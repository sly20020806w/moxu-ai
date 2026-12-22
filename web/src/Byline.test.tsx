// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from './App'
import { api } from './api'

let root: Root
let input: HTMLInputElement
let save: HTMLButtonElement
const sidebar = () => document.querySelector('.brand small')?.textContent

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  history.replaceState({}, '', '#/settings')
  const responses: Record<string, unknown> = {
    '/api/auth/state': { logged_in: true, registered: true },
    '/api/status': { author: '原署名', counts: {}, llm: {} },
    '/api/settings': { author: '原署名', secrets: {}, origins: ['http://localhost:8765'] },
    '/api/auth/credentials': [],
    '/api/zsxq': { connected: false },
  }
  vi.spyOn(api, 'get').mockImplementation(async path => responses[path])
  vi.spyOn(api, 'put').mockResolvedValue({ ok: true })
  root = createRoot(document.body.appendChild(document.createElement('div')))
  await act(async () => root.render(<App />))
  input = document.querySelector<HTMLInputElement>('#author')!
  save = input.form!.querySelector('button')!
})

afterEach(() => {
  act(() => root.unmount())
  document.body.replaceChildren()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function edit(name: string) {
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, name)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

it('previews locally and updates the sidebar only after saving', async () => {
  edit('  新笔名  ')
  expect(document.getElementById('byline-preview')?.textContent).toContain('新笔名')
  expect(sidebar()).toBe('原署名的写作间')
  await act(async () => save.click())
  expect(api.put).toHaveBeenCalledWith('/api/settings', { author: '新笔名' })
  expect(sidebar()).toBe('新笔名的写作间')
  expect(save.disabled).toBe(true)
})

it('counts Unicode characters like Python and allows clearing the byline', async () => {
  edit('字'.repeat(15) + '🌱')
  expect(save.disabled).toBe(false)
  edit('字'.repeat(16) + '🌱')
  expect(save.disabled).toBe(true)
  edit('')
  await act(async () => save.click())
  expect(sidebar()).toBe('写作间')
})

it('keeps a failed edit available for retry without changing the sidebar', async () => {
  vi.mocked(api.put).mockRejectedValueOnce(new Error('保存失败'))
  edit('新笔名')
  await act(async () => save.click())
  expect(input.value).toBe('新笔名')
  expect(save.disabled).toBe(false)
  expect(sidebar()).toBe('原署名的写作间')
  expect(document.querySelector('[role=alert]')?.textContent).toContain('保存失败')
})

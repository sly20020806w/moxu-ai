"""Windows startup for 墨序 AI (Moxu AI)."""
import os
from pathlib import Path

from content_workbench import app, auth, config, xhs
from PIL import ImageFont


def use_windows_fonts():
    fonts = Path(os.environ["WINDIR"]) / "Fonts"
    regular, heavy = fonts / "msyh.ttc", fonts / "msyhbd.ttc"
    if not Path(xhs.FONT).exists() and regular.exists():
        def font(size, bold=False):
            return ImageFont.truetype(str(heavy if bold and heavy.exists() else regular), size)
        xhs._font = font


if __name__ == "__main__":
    use_windows_fonts()
    settings = config.Settings.load()
    print(f"{config.APP_TITLE}   {settings.origins[0]}")
    print("请在浏览器打开上方地址，按 Ctrl+C 停止服务。")
    if not auth.has_credentials(settings.rp_id):
        print("首次注册用的初始化码（仅限本人使用）", config.ensure_setup_code(), flush=True)
    app.main()

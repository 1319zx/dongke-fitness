"""生成 screenshots/preview.png 产品预览海报（仅用于文档展示，不参与应用运行）。

用法：python tools/make-preview.py
依赖：Pillow
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / "screenshots"
W, H = 1920, 1080
CREAM = (245, 241, 231)
LIME = (215, 247, 107)
FONT_BOLD = r"C:\Windows\Fonts\msyhbd.ttc"
FONT_REG = r"C:\Windows\Fonts\msyh.ttc"
FONT_NUM = r"C:\Windows\Fonts\bahnschrift.ttf"
if not Path(FONT_NUM).exists():
    FONT_NUM = r"C:\Windows\Fonts\arialbd.ttf"


def font(path, size):
    return ImageFont.truetype(path, size)


def add_glow(canvas, cx, cy, radius, rgb, alpha):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(layer).ellipse(
        (cx - radius, cy - radius, cx + radius, cy + radius), fill=rgb + (alpha,)
    )
    return Image.alpha_composite(canvas, layer.filter(ImageFilter.GaussianBlur(radius * 0.55)))


canvas = Image.new("RGBA", (W, H), "#0D2019")
grad = Image.new("RGBA", (W, H))
gd = ImageDraw.Draw(grad)
for y in range(H):
    t = y / H
    gd.line((0, y, W, y), fill=(int(11 + 9 * t), int(29 + 17 * t), int(23 + 10 * t), 255))
canvas = grad
canvas = add_glow(canvas, 1660, 80, 430, LIME, 50)
canvas = add_glow(canvas, 120, 1010, 420, (255, 114, 86), 44)

grid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
grid_draw = ImageDraw.Draw(grid)
for x in range(0, W, 96):
    grid_draw.line((x, 0, x, H), fill=CREAM + (10,), width=1)
for y in range(0, H, 96):
    grid_draw.line((0, y, W, y), fill=CREAM + (10,), width=1)
canvas = Image.alpha_composite(canvas, grid)

watermark = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(watermark).text(
    (-8, 770), "MOVE", font=font(FONT_NUM, 270), fill=(0, 0, 0, 0),
    stroke_width=2, stroke_fill=CREAM + (20,)
)
canvas = Image.alpha_composite(canvas, watermark)
draw = ImageDraw.Draw(canvas)

# 品牌
logo = Image.open(ROOT / "assets/icons/icon-192.png").convert("RGBA").resize((70, 70), Image.LANCZOS)
canvas.alpha_composite(logo, (86, 70))
draw = ImageDraw.Draw(canvas)
draw.text((172, 72), "动刻", font=font(FONT_BOLD, 36), fill=(250, 247, 238, 255))
draw.text((174, 118), "DONGKE FITNESS", font=font(FONT_NUM, 16), fill=CREAM + (130,))

# 推荐徽章
badge_text = "训练 · 配餐 · 睡眠 · 天气"
badge_font = font(FONT_BOLD, 20)
bbox = draw.textbbox((0, 0), badge_text, font=badge_font)
bw = bbox[2] - bbox[0] + 58
bx, by = 86, 172
draw.rounded_rectangle((bx, by, bx + bw, by + 46), radius=23, fill=LIME + (255,))
draw.ellipse((bx + 18, by + 19, bx + 28, by + 29), fill=(18, 39, 30, 255))
draw.text((bx + 38, by + 9), badge_text, font=badge_font, fill=(16, 37, 30, 255))

# 眉题与主标题
draw.line((86, 270, 122, 270), fill=LIME + (255,), width=3)
draw.text((136, 257), "MOVE NOW  ·  TRAIN SMART", font=font(FONT_NUM, 20), fill=CREAM + (150,))
draw.text((82, 304), "动在此刻，", font=font(FONT_BOLD, 88), fill=(252, 250, 242, 255))
draw.text((82, 414), "练得刚刚好。", font=font(FONT_BOLD, 88), fill=LIME + (255,))
draw.rounded_rectangle((88, 527, 542, 533), radius=3, fill=LIME + (82,))

lead_font = font(FONT_REG, 24)
for i, line in enumerate(["不用纠结今天练什么、三餐怎么吃。", "告诉我们目标、时间与场地，动刻排好训练、", "配餐、睡眠与天气；实际摄入按真实食物估算。"]):
    draw.text((88, 574 + i * 43), line, font=lead_font, fill=CREAM + (172,))

# 三条产品能力
features = [
    ("01", "每天不重样", "目标、水平、场地与恢复状态共同参与推荐"),
    ("02", "跟着视频练", "46 个动作视频与本地语音讲解，热身、休息自动计时"),
    ("03", "吃睡与天气都有数", "实际摄入、实时天气、睡眠联动与每日科学配餐"),
]
for i, (num, title, desc) in enumerate(features):
    y = 720 + i * 74
    draw.line((88, y - 12, 555, y - 12), fill=CREAM + (24,), width=1)
    draw.text((88, y + 3), num, font=font(FONT_NUM, 18), fill=LIME + (255,))
    draw.text((132, y), title, font=font(FONT_BOLD, 22), fill=(250, 247, 238, 245))
    draw.text((132, y + 30), desc, font=font(FONT_REG, 17), fill=CREAM + (126,))

# 数据
for i, (num, label) in enumerate([("46", "动作与语音讲解"), ("27", "配餐菜谱"), ("40", "城市实时天气"), ("0", "第三方依赖")]):
    x = 88 + i * 138
    draw.text((x, 948), num, font=font(FONT_NUM, 42), fill=(250, 247, 238, 255))
    draw.text((x, 1001), label, font=font(FONT_REG, 17), fill=CREAM + (125,))

# 四张手机截图
order = [
    ("mobile-home.png", "首页 · 天气联动"),
    ("mobile-weather.png", "城市实时天气"),
    ("mobile-meal-2.png", "实际摄入"),
    ("mobile-action-guide.png", "视频与语音"),
]
pw, ph, gap, start_x, phone_y = 292, 632, 26, 632, 204
for i, (filename, label) in enumerate(order):
    x = start_x + i * (pw + gap)
    shot = Image.open(SHOTS / filename).convert("RGBA").resize((pw, ph), Image.LANCZOS)
    mask = Image.new("L", (pw, ph), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, pw - 1, ph - 1), radius=34, fill=255)
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle(
        (x + 2, phone_y + 22, x + pw + 2, phone_y + ph + 22), radius=40, fill=(0, 0, 0, 170)
    )
    canvas = Image.alpha_composite(canvas, shadow.filter(ImageFilter.GaussianBlur(22)))
    draw = ImageDraw.Draw(canvas)
    draw.rounded_rectangle(
        (x - 7, phone_y - 7, x + pw + 7, phone_y + ph + 7), radius=40,
        fill=(7, 16, 13, 255), outline=(255, 255, 255, 28), width=1
    )
    canvas.paste(shot, (x, phone_y), mask)
    draw = ImageDraw.Draw(canvas)
    draw.text((x + 4, phone_y + ph + 30), f"0{i + 1}", font=font(FONT_NUM, 18), fill=LIME + (220,))
    draw.text((x + 38, phone_y + ph + 24), label, font=font(FONT_BOLD, 21), fill=CREAM + (190,))

draw = ImageDraw.Draw(canvas)
draw.text((W - 86, H - 52), "动刻 DONGKE  ·  让每一次训练、每一餐、每一晚和每一次出门都刚刚好", font=font(FONT_REG, 18), fill=CREAM + (105,), anchor="ra")
out = SHOTS / "preview.png"
canvas.convert("RGB").save(out, optimize=True)
print("saved", out)

"""生成动作指导 MP4 视频（480×640 / 24fps / 6 秒循环 / H.264）。

数据来源：
- 动作文案：项目内 assets/data.js（先运行 tools/export-exercises.mjs 导出为 .tmp-video/exercises.json）
- 示范帧：yuhonas/free-exercise-db（The Unlicense，公有领域）
  https://github.com/yuhonas/free-exercise-db
- 编码：FFmpeg（.tmp-video/ffmpeg/package/ffmpeg.exe 或环境变量 FFMPEG_PATH）
- 示范帧目录：.tmp-video/db-images/<free-exercise-db id>/{0,1}.jpg（按 VIDEO_MAP 逐一下载）

用法：
    python tools/generate-exercise-videos.py                 # 生成全部 46 个
    python tools/generate-exercise-videos.py --only bodyweight_squat,plank
"""
from __future__ import annotations

import argparse
import json
import math
import os
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
TMP = ROOT / ".tmp-video"
OUT_DIR = ROOT / "assets" / "videos"
POSTER_DIR = OUT_DIR / "posters"
FFMPEG = Path(os.environ.get("FFMPEG_PATH") or (TMP / "ffmpeg" / "package" / "ffmpeg.exe"))

W, H = 960, 1280
OW, OH = 480, 640
FPS = 24
DURATION = 6.0
FRAMES = int(FPS * DURATION)

INK = (18, 39, 30)
CREAM = (247, 244, 235)
LIME = (215, 247, 107)
CORAL = (255, 114, 86)
MUTED = (111, 125, 116)

FONT_BOLD = r"C:\Windows\Fonts\msyhbd.ttc"
FONT_REG = r"C:\Windows\Fonts\msyh.ttc"
FONT_NUM = r"C:\Windows\Fonts\bahnschrift.ttf"
if not Path(FONT_NUM).exists():
    FONT_NUM = r"C:\Windows\Fonts\arialbd.ttf"


def font(path, size):
    return ImageFont.truetype(path, size)


CATEGORY = {
    "warmup": ("动态热身", (255, 196, 79)),
    "cardio": ("燃脂有氧", (255, 130, 102)),
    "strength": ("力量训练", (196, 174, 255)),
    "core": ("核心训练", (161, 223, 199)),
    "stretch": ("拉伸放松", (147, 206, 248)),
}

# 每个动作使用的示范帧（free-exercise-db 条目 id，0.jpg=起始，1.jpg=完成/发力）
VIDEO_MAP = {
    "march_in_place": "Walking_Treadmill", "shoulder_circles": "Shoulder_Circles",
    "arm_swings": "Dynamic_Chest_Stretch", "hip_circles": "Standing_Hip_Circles",
    "leg_swings": "Front_Leg_Raises", "cat_cow": "Cat_Stretch",
    "side_bend": "Standing_Lateral_Stretch", "jog_in_place": "Jogging_Treadmill",
    "jumping_jack": "Star_Jump", "high_knees": "Running_Treadmill",
    "mountain_climbers": "Mountain_Climbers", "shadow_boxing": "Heavy_Bag_Thrust",
    "skater": "Side_to_Side_Box_Shuffle", "jump_rope": "Rope_Jumping",
    "burpee": "Knee_Tuck_Jump", "jump_squat": "Freehand_Jump_Squat",
    "treadmill_incline": "Walking_Treadmill", "bodyweight_squat": "Bodyweight_Squat",
    "lunge": "Bodyweight_Walking_Lunge", "knee_pushup": "Incline_Push-Up",
    "pushup": "Push-Up_Wide", "wall_sit": "Sit_Squats", "glute_bridge": "Butt_Lift_Bridge",
    "dumbbell_squat": "Goblet_Squat", "dumbbell_row": "Bent_Over_Two-Dumbbell_Row",
    "dumbbell_press": "Dumbbell_Shoulder_Press", "dumbbell_fly": "Side_Lateral_Raise",
    "dumbbell_deadlift": "Stiff-Legged_Dumbbell_Deadlift", "band_row": "Seated_Cable_Rows",
    "band_walk": "Monster_Walk", "leg_press": "Leg_Press", "machine_row": "Seated_Cable_Rows",
    "plank": "Plank", "dead_bug": "Dead_Bug", "bird_dog": "Superman",
    "russian_twist": "Russian_Twist", "side_plank": "Side_Bridge", "cobra": "One_Half_Locust",
    "down_dog": "Pyramid", "child_pose": "Childs_Pose", "quad_stretch": "Standing_Elevated_Quad_Stretch",
    "hip_flexor_stretch": "Kneeling_Hip_Flexor", "figure_four": "Lying_Glute",
    "neck_stretch": "Side_Neck_Stretch", "chest_opener": "Chest_And_Front_Of_Shoulder_Stretch",
    "supine_twist": "Knee_Across_The_Body",
}

BRIGHTNESS = {
    "Push-Up_Wide": 2.15, "Incline_Push-Up": 1.28, "Dead_Bug": 1.24,
    "Knee_Tuck_Jump": 1.18, "Star_Jump": 1.22, "Monster_Walk": 1.12,
    "Seated_Cable_Rows": 1.12, "Walking_Treadmill": 1.05, "Running_Treadmill": 1.06,
    "Russian_Twist": 1.08, "Heavy_Bag_Thrust": 1.04,
}
CONTRAST = {"Push-Up_Wide": 1.12, "Monster_Walk": 1.05}


def smoothstep(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def wrap(text, fnt, max_width):
    lines, line = [], ""
    for ch in text:
        if ch == "\n":
            lines.append(line)
            line = ""
            continue
        trial = line + ch
        if fnt.getlength(trial) > max_width and line:
            lines.append(line)
            line = ch
        else:
            line = trial
    if line:
        lines.append(line)
    return lines


def make_background(accent):
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    top, bottom = (21, 57, 44), (8, 22, 17)
    for y in range(H):
        t = y / (H - 1)
        d.line((0, y, W, y), fill=(round(top[0] + (bottom[0] - top[0]) * t), round(top[1] + (bottom[1] - top[1]) * t), round(top[2] + (bottom[2] - top[2]) * t)))
    # soft accent glow top-right and bottom-left
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((600, -250, 1260, 420), fill=accent + (60,))
    gd.ellipse((-300, 900, 360, 1560), fill=LIME + (22,))
    glow = glow.filter(ImageFilter.GaussianBlur(120))
    img = Image.alpha_composite(img.convert("RGBA"), glow).convert("RGB")
    # fine dot texture
    dots = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dd = ImageDraw.Draw(dots)
    for y in range(40, H, 52):
        for x in range(36, W, 52):
            dd.ellipse((x, y, x + 2, y + 2), fill=(245, 241, 231, 13))
    return Image.alpha_composite(img.convert("RGBA"), dots).convert("RGB")


def load_panel(db_id, idx):
    im = Image.open(TMP / "db-images" / db_id / f"{idx}.jpg").convert("RGB")
    im = ImageOps.fit(im, (840, 560), method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))
    brightness = BRIGHTNESS.get(db_id, 1.06)
    im = ImageEnhance.Brightness(im).enhance(brightness)
    im = ImageEnhance.Contrast(im).enhance(CONTRAST.get(db_id, 1.03))
    im = ImageEnhance.Color(im).enhance(1.03)
    return im


def build_static(ex, accent, category_label):
    img = make_background(accent)
    d = ImageDraw.Draw(img)

    # brand row
    d.rounded_rectangle((56, 44, 114, 102), radius=18, fill=LIME)
    d.text((85, 73), "动", font=font(FONT_BOLD, 34), fill=INK, anchor="mm")
    d.text((132, 56), "动刻 · 视频指导", font=font(FONT_BOLD, 27), fill=CREAM)
    pill_text = category_label
    pf = font(FONT_BOLD, 20)
    pw = pf.getlength(pill_text) + 42
    d.rounded_rectangle((900 - pw, 48, 900, 96), radius=24, fill=None, outline=accent, width=2)
    d.ellipse((900 - pw + 16, 67, 900 - pw + 26, 77), fill=accent)
    d.text((900 - pw + 34, 57), pill_text, font=pf, fill=accent)

    # title block
    d.text((56, 132), ex["name"], font=font(FONT_BOLD, 58), fill=CREAM)
    d.text((58, 212), ex["en"], font=font(FONT_NUM, 21), fill=accent)

    # breathing row between photo and card
    d.ellipse((60, 860, 84, 884), fill=accent)
    d.ellipse((67, 867, 77, 877), fill=INK)
    d.text((98, 854), "发力呼气  ·  还原吸气  ·  保持顺畅", font=font(FONT_BOLD, 26), fill=CREAM)
    d.text((900, 862), "动作示范 · 循环播放", font=font(FONT_REG, 18), fill=(206, 219, 208), anchor="ra")

    # instruction card (base)
    d.rounded_rectangle((48, 906, 912, 1208), radius=34, fill=(250, 247, 239))

    # footer
    d.text((480, 1245), "示范视频为节奏示意 · 姿势细节以动作要点为准，如有不适请停止", font=font(FONT_REG, 16), fill=(128, 147, 136), anchor="ma")
    return img


def build_step_layers(ex, accent):
    layers = []
    steps = ex["steps"]
    for idx, step in enumerate(steps):
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)
        # label
        d.rounded_rectangle((80, 929, 88, 953), radius=4, fill=accent)
        d.text((102, 925), "动作要点", font=font(FONT_BOLD, 23), fill=INK)
        d.text((878, 927), f"{idx + 1:02d} / {len(steps):02d}", font=font(FONT_NUM, 22), fill=MUTED, anchor="ra")
        # step text, auto fit
        fsize = 31
        while fsize > 24:
            fnt = font(FONT_BOLD, fsize)
            step_lines = wrap(step, fnt, 792)
            if len(step_lines) <= 3 and all(fnt.getlength(l) <= 792 for l in step_lines):
                break
            fsize -= 1
        line_h = int(fsize * 1.38)
        y = 976
        for line in step_lines[:3]:
            d.text((82, y), line, font=fnt, fill=INK)
            y += line_h
        # cue row
        cue_font = font(FONT_REG, 22)
        cue_lines = wrap(ex["cue"], cue_font, 728)[:2]
        cue_y = min(1127, y + 14)
        d.text((82, cue_y), "提示", font=font(FONT_BOLD, 21), fill=(108, 130, 65))
        for j, line in enumerate(cue_lines):
            d.text((144, cue_y + j * 31), line, font=cue_font, fill=(76, 94, 83))
        layers.append(layer)
    return layers


def compose_frame(t, base, panels, panel_mask, step_layers, accent, step_period=2.0):
    frame = base.copy()
    # photo transition
    if t < 1.35:
        photo = panels[0]
    elif t < 2.0:
        photo = Image.blend(panels[0], panels[1], smoothstep((t - 1.35) / 0.65))
    elif t < 3.35:
        photo = panels[1]
    elif t < 4.0:
        photo = Image.blend(panels[1], panels[0], smoothstep((t - 3.35) / 0.65))
    else:
        photo = panels[0]
    frame.paste(photo, (60, 272), panel_mask)
    sd = ImageDraw.Draw(frame)
    # subtle frame line around the demo panel
    sd.rounded_rectangle((60, 272, 900, 832), radius=34, outline=(245, 241, 231), width=2)

    # step text fade / rise
    step_idx = min(len(step_layers) - 1, int(t / step_period))
    local = t - step_idx * step_period
    fade = smoothstep(local / 0.24)
    layer = step_layers[step_idx]
    alpha = layer.getchannel("A").point(lambda p: int(p * fade))
    rise = int(9 * (1 - fade))
    frame.paste(layer, (0, rise), alpha)

    # progress bar
    p = max(0.0, min(1.0, t / DURATION))
    sd.rounded_rectangle((56, 1232, 904, 1240), radius=4, fill=(39, 62, 51))
    if p > 0.004:
        sd.rounded_rectangle((56, 1232, 56 + int(848 * p), 1240), radius=4, fill=accent)
    return frame


def encode_one(ex_id, ex):
    db_id = VIDEO_MAP[ex_id]
    category_label, accent = CATEGORY.get(ex["category"], CATEGORY["strength"])
    base = build_static(ex, accent, category_label)
    step_layers = build_step_layers(ex, accent)
    panels = [load_panel(db_id, 0), load_panel(db_id, 1)]
    panel_mask = Image.new("L", (840, 560), 0)
    ImageDraw.Draw(panel_mask).rounded_rectangle((0, 0, 839, 559), radius=34, fill=255)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    POSTER_DIR.mkdir(parents=True, exist_ok=True)
    out_path = OUT_DIR / f"{ex_id}.mp4"
    poster_path = POSTER_DIR / f"{ex_id}.jpg"

    # poster frame (first step, start pose)
    poster = compose_frame(0.55, base, panels, panel_mask, step_layers, accent).resize((OW, OH), Image.Resampling.LANCZOS)
    poster.save(poster_path, quality=84, optimize=True)

    cmd = [
        str(FFMPEG), "-y", "-hide_banner", "-loglevel", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{OW}x{OH}", "-r", str(FPS), "-i", "-",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "27",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", str(out_path),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    try:
        for i in range(FRAMES):
            t = i / FPS
            frame = compose_frame(t, base, panels, panel_mask, step_layers, accent)
            frame = frame.resize((OW, OH), Image.Resampling.LANCZOS)
            proc.stdin.write(frame.tobytes())
        proc.stdin.close()
        err = proc.stderr.read().decode("utf-8", "replace")
        code = proc.wait()
        if code != 0:
            raise RuntimeError(f"ffmpeg failed ({code}): {err[:500]}")
    finally:
        if proc.poll() is None:
            proc.kill()
    return out_path.stat().st_size


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--only", default="", help="comma separated exercise ids")
    args = parser.parse_args()
    data = json.loads((TMP / "exercises.json").read_text(encoding="utf-8"))
    ids = [i for i in args.only.split(",") if i] or list(data.keys())
    if not FFMPEG.exists():
        raise SystemExit(f"FFmpeg not found: {FFMPEG}")
    total = 0
    for n, ex_id in enumerate(ids, 1):
        if ex_id not in data or ex_id not in VIDEO_MAP:
            print("skip unknown", ex_id)
            continue
        size = encode_one(ex_id, data[ex_id])
        total += size
        print(f"[{n:02d}/{len(ids)}] {ex_id:<24} {size/1024:6.1f} KB")
    print(f"done: {len(ids)} videos, {total/1024/1024:.2f} MB (mp4)")


if __name__ == "__main__":
    main()

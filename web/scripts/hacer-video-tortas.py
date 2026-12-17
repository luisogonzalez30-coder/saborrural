#!/usr/bin/env python3
"""Genera public/video/tortas.mp4 (reel vertical 720x960 en bucle) con todas las fotos de tortas.
Cada foto se muestra completa (sin zoom ni recorte). Uso: python3 scripts/hacer-video-tortas.py  (requiere ffmpeg + Pillow)"""
import os, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G = os.path.join(ROOT, "public/img/g")
FONTS = os.path.join(ROOT, "..", "enlaces-assets")
W, H = 720, 960
SHOW, FADE = 1.25, 0.3           # segundos por torta / duración del cruce
PINK, INK = (245, 154, 172), (12, 13, 15)

TORTAS = ["torta-mariposas-rosa", "torta-corazon-roja", "torta-novios", "torta-oreo", "torta-bluey", "torta-roja-perlas",
          "torta-almendras", "torta-azul-amarilla", "torta-corazon-rosas", "torta-frambuesa-manjar", "torta-amarilla-dorada",
          "torta-cafe-lazo", "torta-nuez-caramelizada", "torta-corazon-burdeos", "torta-rosetas", "torta-chocolate-manjar"]

def font(name, size): return ImageFont.truetype(os.path.join(FONTS, name), size)

def frame_foto(path):
    im = Image.open(path).convert("RGB")
    if abs(im.width / im.height - W / H) < 0.02:
        return im.resize((W, H), Image.LANCZOS)
    bg = im.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(28))
    bg = Image.blend(bg, Image.new("RGB", (W, H), INK), 0.45)
    s = min(W / im.width, H / im.height)
    fg = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    bg.paste(fg, ((W - fg.width) // 2, (H - fg.height) // 2))
    return bg

def overlay(im, i, n):
    d = ImageDraw.Draw(im, "RGBA")
    gap, bw = 6, (W - 32 - 6 * (n - 1)) / n            # barra de progreso tipo stories
    for k in range(n):
        x = 16 + k * (bw + gap)
        d.rounded_rectangle([x, 16, x + bw, 22], 3, fill=(255, 255, 255, 235 if k <= i else 90))
    txt, f = "Encarga la tuya", font("hanken700.ttf", 30)
    tw = d.textlength(txt, font=f); pw, ph = tw + 64, 58; x0, y0 = (W - pw) / 2, H - 28 - ph
    d.rounded_rectangle([x0, y0, x0 + pw, y0 + ph], 29, fill=PINK + (255,))
    d.text((W / 2, y0 + ph / 2), txt, font=f, fill=INK, anchor="mm")
    return im

def frame_cta():
    im = Image.new("RGB", (W, H), INK); d = ImageDraw.Draw(im, "RGBA")
    d.ellipse([-200, 520, 920, 1500], fill=(245, 154, 172, 40))
    logo = Image.open(os.path.join(ROOT, "public/img/logo.png")).convert("RGBA"); logo.thumbnail((190, 190))
    im.paste(logo, ((W - logo.width) // 2, 150), logo)
    d.text((W / 2, 440), "Tu torta,", font=font("bricolage800.ttf", 92), fill=(243, 241, 234), anchor="mm")
    d.text((W / 2, 545), "a tu gusto", font=font("caveat700.ttf", 120), fill=PINK, anchor="mm")
    f = font("hanken700.ttf", 34); txt = "Cotiza por WhatsApp"; tw = d.textlength(txt, font=f)
    pw, ph = tw + 84, 78; x0, y0 = (W - pw) / 2, 660
    d.rounded_rectangle([x0, y0, x0 + pw, y0 + ph], 39, fill=PINK + (255,)); d.text((W / 2, y0 + ph / 2), txt, font=f, fill=INK, anchor="mm")
    d.text((W / 2, 800), "Retiro gratis en el local · Delivery a coordinar", font=font("hanken600.ttf", 27), fill=(243, 241, 234, 220), anchor="mm")
    d.text((W / 2, 880), "Sabor Rural · Ruta J-60 km 95, Licantén", font=font("hanken600.ttf", 25), fill=(243, 241, 234, 150), anchor="mm")
    return im

def main():
    n = len(TORTAS) + 1
    tmp = tempfile.mkdtemp(); files = []
    for i, name in enumerate(TORTAS):
        p = os.path.join(tmp, f"{i:02d}.png"); overlay(frame_foto(os.path.join(G, name + ".jpg")), i, n).save(p); files.append((p, SHOW + FADE))
    p = os.path.join(tmp, "cta.png"); cta = frame_cta()
    ImageDraw.Draw(cta, "RGBA").rounded_rectangle([16, 16, W - 16, 22], 3, fill=(255, 255, 255, 235)); cta.save(p); files.append((p, 2.2 + FADE))
    # el primer cuadro (póster) sin cruce de entrada: sirve de portada
    Image.open(os.path.join(tmp, "00.png")).convert("RGB").save(os.path.join(ROOT, "public/video/tortas-poster.jpg"), quality=86)
    cmd = ["ffmpeg", "-y", "-loglevel", "error"]
    for p, t in files: cmd += ["-loop", "1", "-framerate", "30", "-t", f"{t}", "-i", p]
    chain, last, off = [], "0:v", 0.0
    for k in range(1, len(files)):
        off += files[k - 1][1] - FADE
        out = f"v{k}"; chain.append(f"[{last}][{k}:v]xfade=transition=fade:duration={FADE}:offset={off:.2f}[{out}]"); last = out
    cmd += ["-filter_complex", ";".join(chain), "-map", f"[{last}]", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-profile:v", "main",
            "-crf", "27", "-preset", "slow", "-movflags", "+faststart", "-an", os.path.join(ROOT, "public/video/tortas.mp4")]
    subprocess.run(cmd, check=True)

if __name__ == "__main__":
    os.makedirs(os.path.join(ROOT, "public/video"), exist_ok=True); main()

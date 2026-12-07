"""Генерация QR-кода сайта после размещения на хостинге.
Использование:
    pip install qrcode
    python3 make_qr.py https://ваш-сайт.ru
Результат: img/qr.svg (заменит заглушку).
"""
import sys, qrcode, qrcode.image.svg
url = sys.argv[1]
img = qrcode.make(url, image_factory=qrcode.image.svg.SvgPathFillImage, border=2)
img.save("img/qr.svg")
print("QR сохранён в img/qr.svg →", url)

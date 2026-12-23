from pathlib import Path
p=Path('output/refined/build_screens.py')
s=p.read_text(encoding='utf8')
changes=[
 ('<p class="helper notice">6 bookmark', '<p class="helper notice home-footer">6 bookmark'),
 ("btn('Xóa thẻ Tiếng Nhật','quiet')+btn('Xóa tất cả bộ lọc','quiet')", "btn('Xóa thẻ Tiếng Nhật','quiet filter-clear')"),
 ('<div class="sheet-context" aria-hidden="true">', '<div class="sheet-context share-context" aria-hidden="true">'),
 ("else '<div class=\"stack\">'+preview(True)+field", "else '<div class=\"stack\">'+preview(True,link=True)+field"),
 ("btn('Xem bookmark','primary full',href='detail.html')", "btn('Xem bookmark','primary full')"),
 ("btn('Đặt nhắc riêng (không bắt buộc)','full',href='reminder.html')", "btn('Đặt nhắc riêng (không bắt buộc)','full')"),
 ("btn('Không đặt nhắc riêng','full',href='reminder.html')", "btn('Không đặt nhắc riêng','full')"),
 ("'<div class=\"notice\" id=\"reminder-message\"><h3 class=\"'", "'<div class=\"notice\" id=\"reminder-message\"><h2 class=\"item-title '"),
 ("+title+'</h3><p class=\"helper detail-description\">'", "+title+'</h2><p class=\"helper detail-description\">'"),
]
for old,new in changes:
 if old not in s: print('Not found:',old)
 else: s=s.replace(old,new)
# Original back relationships. No new routes or application state.
s=s.replace('ib("back","Quay lại","home.html")', 'ib("back","Quay lại",{"Chỉnh sửa bookmark":"detail.html","Sửa nhắc riêng":"detail.html","Nhắc tự động":"settings.html","Quản lý thẻ":"settings.html","Nhắc riêng theo lịch":"settings.html"}.get(title,"home.html"))')
# Video asset is recognized without a second full primary action.
s=s.replace("def preview(reading=False", "def video_thumb():\n return '<span class=\"thumb-wrap\"><img class=\"thumb\" src=\"assets/study.png\" alt=\"\"><span class=\"thumb-play\">'+icon('play')+'</span></span>'\ndef preview(reading=False")
s=s.replace('pic=f\'<div class="thumb file-thumb">', 'pic=f\'<div class="thumb file-thumb">')
s=s.replace("else '<img class=\"thumb\" src=\"assets/study.png\" alt=\"\">'", 'else video_thumb()')
# Preview's study photo gets the same video mark.
s=s.replace('<img class="thumb" src="assets/{"reading" if reading else "study"}.png" alt="">', '{\'<img class="thumb" src="assets/reading.png" alt="">\' if reading else video_thumb()}')
# Native screenshot reference contains functional unread state.
s=s.replace('{icon(ic)}<span>{label}</span></a>\' for key,ic,label', '{icon(ic)}{\'<span class="unread-dot" aria-hidden="true"></span>\' if key==\'notifications\' else \'\'}<span>{label}</span></a>\' for key,ic,label')
# Restore the visible paste action from the supplied add screen.
s=s.replace("field('Dán liên kết','vietcetera.com/vn/doc-sach-moi-ngay','url')", "'<div class=\"field\"><label for=\"url\">Dán liên kết</label><div class=\"paste-field\"><input id=\"url\" value=\"vietcetera.com/vn/doc-sach-moi-ngay\">'+ib('clipboard','Dán từ bộ nhớ tạm')+'</div></div>'")
s=s.replace("PATHS = {", "PATHS = {\n 'clipboard':'M9 4H5v18h14V4h-4M9 2h6v5H9zM9 12h6M9 16h6',")
p.write_text(s,encoding='utf8')

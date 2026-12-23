"""Editable visual proofs from SaveCue.pdf. No backend or persistence is simulated."""
from pathlib import Path
import json

ROOT = Path(__file__).parent
PATHS = {
 'clipboard':'M9 4H5v18h14V4h-4M9 2h6v5H9zM9 12h6M9 16h6',
 'back':'m15 18-6-6 6-6', 'next':'m9 6 6 6-6 6', 'close':'m6 6 12 12M18 6 6 18',
 'plus':'M12 5v14M5 12h14', 'search':'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
 'bell':'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
 'bookmark':'M6 3h12v18l-6-4-6 4z', 'home':'m3 10 9-8 9 8v11h-6v-7H9v7H3z',
 'settings':'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M9 2h6l1 3 3 1 3 5-2 2v3l-5 6-3-1-3 1-5-6v-3l-2-2 3-5 3-1z',
 'more':'M5 12h.01M12 12h.01M19 12h.01', 'check':'m5 12 4 4L19 6',
 'edit':'m4 16 11-11 4 4L8 20H4zM13 7l4 4', 'trash':'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
 'external':'M14 3h7v7M21 3l-11 11M10 3H3v18h18v-7', 'file':'M5 2h9l5 5v15H5zM14 2v6h5M8 13h8M8 17h5',
 'image':'M3 3h18v18H3zM3 17l6-7 5 6 3-4 4 5M15 7h.01', 'tag':'M3 3h8l10 10-8 8L3 11zM7 7h.01',
 'clock':'M12 8v5l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
 'layers':'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 'repeat':'M4 7h14l-3-3M20 17H6l3 3M20 7v5M4 17v-5',
 'shield':'m12 2 8 4v7c0 5-8 9-8 9s-8-4-8-9V6zM8 11l3 3 5-5',
 'info':'M12 11v6M12 7h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
 'sun':'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2',
 'play':'m9 5 10 7-10 7z', 'calendar':'M3 5h18v16H3zM7 2v6M17 2v6M3 10h18', 'code':'m8 6-6 6 6 6M16 6l6 6-6 6M14 3l-4 18',
}
def icon(name):
 return f'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="{PATHS[name]}"/></svg>'
def btn(text,cls='',ico=None,href=None,extra=''):
 body=(icon(ico) if ico else '')+text
 return f'<a class="button {cls}" href="{href}" {extra}>{body}</a>' if href else f'<button class="{cls}" type="button" {extra}>{body}</button>'
def ib(name,label,href=None): return btn('', 'icon-button',name,href,f'aria-label="{label}"')
def header(title,sub='',back=True,action=''):
 return f'<header class="header">{ib("back","Quay lại",{"Chỉnh sửa bookmark":"detail.html","Sửa nhắc riêng":"detail.html","Nhắc tự động":"settings.html","Quản lý thẻ":"settings.html","Nhắc riêng theo lịch":"settings.html"}.get(title,"home.html")) if back else ""}<div class="grow"><h1 class="{"" if back else "large-title"}">{title}</h1>{f"<p class=muted>{sub}</p>" if sub else ""}</div>{action}</header>'
def nav(current):
 return '<nav class="bottom-nav" aria-label="Điều hướng chính">'+''.join(f'<a href="{key}.html" {"aria-current=page" if key==current else ""}>{icon(ic)}{'<span class="unread-dot" aria-hidden="true"></span>' if key=='notifications' else ''}<span>{label}</span></a>' for key,ic,label in [('home','home','Trang chủ'),('notifications','bell','Thông báo'),('settings','settings','Cài đặt')])+'</nav>'
def field(label,value='',id='name',optional=False,extra=''):
 return f'<div class="field"><label for="{id}">{label}{"<span class=optional>Không bắt buộc</span>" if optional else ""}</label><input id="{id}" value="{value}" {extra}></div>'
def switch(label,on=True,disabled=False):
 return f'<label class="switch"><input type="checkbox" role="switch" aria-label="{label}" {"checked" if on else ""} {"disabled" if disabled else ""}></label>'
def toggle(title,sub='',on=True,disabled=False):
 return f'<div class="row"><div class="grow"><h2 class="item-title">{title}</h2>{f"<p class=helper>{sub}</p>" if sub else ""}</div>{switch(title,on,disabled)}</div>'
def tags(values=('Tiếng Nhật','Học tập'),editable=False):
 return '<div class="tags">'+''.join(btn(v+' ×','tag-button',extra=f'aria-label="Gỡ thẻ {v}"') if editable else f'<span class="tag">{v}</span>' for v in values)+(btn('Thêm thẻ','tag-button','plus') if editable else '')+'</div>'
def segment(labels=('Chưa xem','Đang xem','Đã xem'),selected=0,disabled=False):
 return '<div class="segment" role="group" aria-label="Lựa chọn">'+''.join(btn(t,'selected' if i==selected else '',extra=f'aria-pressed="{str(i==selected).lower()}" '+('disabled' if disabled else '')) for i,t in enumerate(labels))+'</div>'
def video_thumb():
 return '<span class="thumb-wrap"><img class="thumb" src="assets/study.png" alt=""><span class="thumb-play">'+icon('play')+'</span></span>'
def preview(reading=False,original=False,link=False):
 title='Làm thế nào để xây dựng thói quen đọc sách?' if reading else '5 mẹo ghi nhớ ngữ pháp JLPT N4'
 return f'<div class="panel">{("<p class=helper>Tiêu đề gốc (giữ nguyên)</p>" if original else "")}<div class="row">{'<img class="thumb" src="assets/reading.png" alt="">' if reading else video_thumb()}<div class="grow"><h2 class="item-title">{title}</h2><p class="helper">{("Vietcetera / Liên kết" if link else "Vietcetera / Bài viết") if reading else "YouTube / Đã lưu 12/10/2026"}</p></div></div></div>'
def bookmark(kind='study',panel=True):
 data={'study':('Mẹo học N4','5 mẹo ghi nhớ ngữ pháp JLPT N4','YouTube / 12/10/2026',('Tiếng Nhật','Học tập'),'Đang xem','watching'), 'react':('Học React Hooks','React Hooks: useState và useEffect','Viblo / 05/09/2026',('Lập trình','React'),'Chưa xem','unread'), 'pdf':('Lộ trình N4','JLPT N4 — Kế hoạch học 8 tuần.pdf','Tệp trên máy / 10/10/2026',('Tiếng Nhật',),'Chưa xem','unread')}[kind]
 title,desc,meta,ts,state,sc=data
 pic=f'<div class="thumb file-thumb">{icon("file")}<span>PDF / 24 trang</span></div>' if kind=='pdf' else f'<div class="thumb file-thumb code-thumb">{icon("code")}<span>React Hooks</span></div>' if kind=='react' else video_thumb()
 return f'<article class="bookmark {"panel" if panel else ""}"><div class="top">{pic}<div class="grow"><h3><a class="link-row" href="detail.html">{title}</a></h3><p class="helper">{desc}</p><p class="helper">{meta}</p></div>{ib("more","Tùy chọn cho "+title)}</div><div class="row between">{tags(ts)}<span class="state {sc}">{state}</span></div>{f"<div class=reminder-line>{icon('bell')}<span>Hôm nay, 20:00 / Hằng ngày</span></div>" if kind=='study' else ""}</article>'
def row(title,sub='',value='',ic='bell',href=None):
 return f'<a class="list-row link-row" href="{href or "#"}">{icon(ic)}<div class="grow"><span>{title}</span>{f"<p class=helper>{sub}</p>" if sub else ""}</div><span class="trailing">{value}</span>{icon("next")}</a>'
def action(text): return f'<footer class="action-bar">{btn(text,"primary full")}</footer>'
def detail():
 return header('Chi tiết bookmark',action=ib('more','Tùy chọn bookmark'))+f'<div class="stack"><article class="panel"><div class="cover-wrap"><img class="cover" src="assets/study.png" alt="Sổ học tiếng Nhật và tách trà">{btn("","play","play",extra="aria-label=Phát")}<span class="duration">12:48</span></div><h2 class="detail-title">Mẹo học N4</h2><p class="muted detail-description">5 mẹo ghi nhớ ngữ pháp JLPT N4</p><p class="helper detail-meta">YouTube / Đã lưu 12/10/2026</p>{tags()}<div class="rule"></div><div class="row"><span class="muted grow">Trạng thái</span><span class="watching">Đang xem</span>{btn("Sửa","quiet",href="edit.html")}</div></article><div class="panel">{row("Nhắc riêng đang bật","Hôm nay, 20:00 / Hằng ngày",ic="bell",href="reminder.html")}<p class="helper">Bắt đầu 12/10/2026. Bạn đã tự đặt lịch này.</p></div><div class="row">{btn("Mở","primary grow","external")}{btn("Sửa","grow","edit","edit.html")}{btn("Xóa","danger","trash","delete.html")}</div></div>'
def home():
 return header('Đã lưu','Giữ lại hay, xem lại sau.',False,ib('bookmark','Đã lưu'))+'<div class="summary">'+''.join(f'<div><strong>{n}</strong><small class="{c}">{t}</small></div>' for n,t,c in [(3,'Chưa xem','unread'),(1,'Đang xem','watching'),(2,'Đã xem','done')])+'</div>'+f'<a class="searchbox" style="min-height:44px;color:var(--color-muted)" href="search.html">{icon("search")}Tìm tiêu đề, thẻ hoặc nguồn</a><div class="chips">'+''.join(btn(t,'selected' if i==0 else '') for i,t in enumerate(['Tất cả (6)','Video','Bài viết','Ảnh','PDF']))+'</div><div class="row between"><h2>Thư viện của bạn</h2>'+btn('Mới cập nhật','quiet')+'</div><div class="stack tight">'+''.join(bookmark(k) for k in ['study','react','pdf'])+'</div><p class="helper notice home-footer">6 bookmark / 4 chưa xem xong<br>Cuộn để xem thêm</p>'+btn('','primary fab','plus','add.html','aria-label="Thêm bookmark"')+nav('home')
def notifications():
 notices=[('layers','Bạn có 4 bookmark chưa xem xong','Tự động / 20/10 09:00','Xem chưa xong',True),('repeat','Xem lại ‘Học React Hooks’ đã lưu hơn 1 tháng','Tự động / 13/10 09:00','Mở bookmark',True),('bell','Đến giờ xem ‘Mẹo học N4’','Nhắc riêng / 19/10 20:00','Đã đọc / Mở',False)]
 return header('Thông báo','2 thông báo chưa đọc',False,ib('check','Đánh dấu tất cả đã đọc'))+'<div class="chips">'+''.join(btn(t,'selected' if i==0 else '') for i,t in enumerate(['Tất cả','Tự động','Nhắc riêng']))+'</div><div class="row between"><h2>Thông báo đã giao</h2>'+btn('Đánh dấu đã đọc','quiet')+'</div><div class="notification-list">'+''.join(f'<article class="notification {"is-unread" if unread else ""}">{icon(ic)}<div class="grow"><h3>{title}</h3><p class="helper">{meta}</p><a href="detail.html">{label}</a></div>{"<span class=helper>Chưa đọc</span>" if unread else ""}</article>' for ic,title,meta,label,unread in notices)+'</div><h2 class="section-title">Nhắc riêng sắp tới</h2><div class="panel"><a class="row link-row" href="schedule.html"><div class="watching"><strong>20:00</strong><br><small>20/10</small></div><div class="grow"><h3>Mẹo học N4</h3><p class="helper">20/10/2026 / Hằng ngày</p></div>'+icon('next')+'</a><div class="rule"></div>'+btn('Xem tất cả lịch nhắc riêng','quiet full',href='schedule.html')+'</div>'+nav('notifications')
def settings():
 groups=[('Thông báo & nhắc xem',[('Nhắc tự động','2 loại nhắc đang bật','Bật','bell','automatic.html'),('Quyền thông báo','Được phép gửi thông báo','Đã cấp','shield',None),('Nhắc riêng theo lịch','1 nhắc sắp tới cho Mẹo học N4','1 sắp tới','clock','schedule.html')]),('Thư viện & hiển thị',[('Quản lý thẻ','Tiếng Nhật, Học tập, React…','6 thẻ','tag','tags.html'),('Giao diện','','Sáng','sun',None),('Quyền ảnh & tệp','Chỉ truy cập nội dung bạn chọn','','image',None)])]
 return header('Cài đặt','Một thư viện, theo cách của bạn.',False)+''.join(f'<h2 class="section-title">{title}</h2><div class="panel">'+''.join(row(*r) for r in rows)+'</div>' for title,rows in groups)+'<div class="panel section-title">'+row('Về ứng dụng','','1.0.0','info')+'<div class="rule"></div><p class="helper">Chính sách quyền riêng tư & điều khoản</p></div>'+nav('settings')
def edit(add=False):
 content=('<div class="field"><label for="url">Dán liên kết</label><div class="paste-field"><input id="url" value="vietcetera.com/vn/doc-sach-moi-ngay">'+ib('clipboard','Dán từ bộ nhớ tạm')+'</div></div>'+f'<div class="two">{btn("Chọn ảnh",ico="image")}{btn("Chọn tệp / PDF",ico="file")}</div>'+preview(True)) if add else preview(original=True)
 content+=field('Tên riêng','Đọc 15 phút mỗi ngày' if add else 'Mẹo học N4',optional=True)+'<div class="field"><span class="legend">Thẻ <span class="optional">Không bắt buộc</span></span>'+tags(('Học tập',) if add else ('Tiếng Nhật','Học tập'),True)+'</div><div class="field"><span class="legend">Trạng thái</span>'+segment(selected=0 if add else 1)+'</div>'
 content+= ('<div class="panel">'+row('Nhắc riêng','Chưa đặt lịch. Không tự tạo nhắc.','Đặt lịch','bell','reminder.html')+'</div><p class="helper">Tiêu đề gốc được giữ nguyên khi lưu.</p>') if add else '<div class="panel">'+toggle('Nhắc riêng','Hằng ngày lúc 20:00')+'<div class="rule"></div>'+row('Sửa ngày & giờ nhắc','Bắt đầu từ 12/10/2026','20:00','calendar','reminder.html')+'</div><p class="helper">Lần nhắc tiếp theo: hôm nay, 20/10 lúc 20:00. Nhắc tự động được quản lý riêng trong Cài đặt.</p>'
 return header('Thêm bookmark' if add else 'Chỉnh sửa bookmark')+'<div class="stack">'+content+'</div>'+action('Lưu bookmark' if add else 'Lưu thay đổi')
def automatic(off=False):
 chunks=''
 for title,desc,summary,freq in [('Bookmark chưa xem xong','Nhắc số bookmark còn Chưa xem hoặc Đang xem trong thư viện.','3 Chưa xem + 1 Đang xem = 4','Hằng tuần / Thứ 3'),('Xem lại bookmark cũ','Chọn ngẫu nhiên 1 bookmark Chưa xem đã lưu ít nhất 1 tháng.','Đủ điều kiện: Học React Hooks / 05/09/2026','Hằng tháng / Ngày 13')]:
  chunks+='<div class="panel">'+toggle(title,on=not off,disabled=off)+f'<p class="notice">{desc}</p><p class="helper">{summary}</p><div class="rule"></div>'+f'<div class="row between"><span>Tần suất</span>{btn(freq,"quiet",extra="disabled" if off else "")}</div><div class="row between"><span>Giờ gửi</span>{btn("09:00","quiet",extra="disabled" if off else "")}</div></div>'
 return header('Nhắc tự động')+'<div class="panel">'+toggle('Bật nhắc tự động','Để những điều hay không bị quên',not off)+'</div><p class="notice">'+('Nhắc tự động đã tắt. Không gửi gợi ý; lịch đã lưu bên dưới được giữ lại.' if off else 'Chọn loại nhắc và lịch gửi phù hợp. Mỗi loại có thể bật hoặc tắt riêng.')+'</p><div class="stack '+('disabled-settings' if off else '')+'">'+chunks+'</div><p class="notice">'+('Nhắc riêng vẫn hoạt động: Mẹo học N4 hôm nay, 20/10/2026 lúc 20:00.' if off else 'Tắt nhắc tự động không tắt lịch nhắc riêng bạn đã đặt.')+'</p>'
def search(empty=False):
 filters='<div class="panel"><div class="row between"><h2>Bộ lọc</h2>'+btn('Đặt lại','quiet')+'</div><div class="two">'+''.join(f'<div class="field"><label for="filter-{i}">{label}</label><select id="filter-{i}"><option>{value}</option><option>{"Tất cả" if i==0 else "Đã xem" if i==1 else "YouTube" if i==2 else "Video"}</option></select></div>' for i,(label,value) in enumerate([('Thẻ','Tiếng Nhật'),('Trạng thái','Tất cả'),('Nguồn','Tất cả'),('Loại','Tất cả')]))+'</div><div class="row between">'+btn('Xóa thẻ Tiếng Nhật','quiet filter-clear')+'</div></div>'
 result='<div class="empty">'+icon('search')+'<h2>Không tìm thấy bookmark</h2><p class="muted">Không có kết quả cho “Kanji N2” với thẻ Tiếng Nhật. Thử từ khóa khác hoặc xóa bộ lọc.</p><div class="stack tight">'+btn('Xóa bộ lọc','primary full')+btn('Xóa từ khóa','full')+'</div></div>' if empty else '<div class="stack tight">'+bookmark()+bookmark('pdf')+'</div>'
 return header('Tìm kiếm')+f'<div class="stack"><div class="searchbox">{icon("search")}<input aria-label="Tìm kiếm bookmark" value="{"Kanji N2" if empty else "N4"}">{ib("close","Xóa từ khóa")}</div>{filters}<div class="row between"><h2>{0 if empty else 2} kết quả</h2><small>Khớp tiêu đề & tên riêng</small></div>{result}</div>'
def tag_manager():
 rows=''.join(f'<div class="list-row"><div class="grow"><span class="table-name">{name}</span><p class="helper">{count} bookmark</p></div>{btn("Đổi tên","quiet",extra=f"aria-label='Đổi tên thẻ {name}'")}{btn("","icon-button danger","trash",extra=f"aria-label='Xóa thẻ {name}'")}</div>' for name,count in [('Tiếng Nhật',3),('Học tập',3),('Lập trình',1),('React',1),('Đọc sách',1),('Cảm hứng',1)])
 return header('Quản lý thẻ')+'<div class="row between"><h2>6 thẻ trong thư viện</h2><small>6 bookmark</small></div><div class="panel tag-list section-title">'+rows+'</div><p class="notice">Một bookmark có thể có nhiều thẻ, nên tổng lượt gắn thẻ có thể lớn hơn 6.</p><div class="stack tight">'+field('Tên thẻ mới',id='new-tag',extra='placeholder="Nhập tên thẻ"')+btn('Tạo thẻ','primary full')+'</div><p class="notice">Xóa thẻ chỉ gỡ thẻ đó khỏi bookmark. Không xóa bất kỳ bookmark nào.</p>'
def schedule():
 return header('Nhắc riêng theo lịch')+'<p class="muted">Tất cả nhắc riêng sắp tới, sắp xếp theo ngày và giờ tăng dần.</p><div class="row between section-title"><h2>Hôm nay, 20/10/2026</h2><small>1 nhắc</small></div><div class="panel"><div class="row between"><h2>20:00</h2><small>Hằng ngày</small></div><div class="rule"></div>'+bookmark(panel=False)+'<p class="notice">Lần tiếp theo: 20/10/2026 lúc 20:00. Lịch hằng ngày bắt đầu từ 12/10/2026.</p><div class="two">'+btn('Mở bookmark','primary',href='detail.html')+btn('Sửa nhắc',href='reminder.html')+'</div>'+btn('Hủy nhắc riêng','danger full')+'</div><p class="notice">Hủy nhắc riêng không xóa bookmark. Nhắc tự động được quản lý riêng.</p><h2 class="section-title">Lối vào lịch nhắc</h2><div class="two">'+btn('Cài đặt','quiet','settings','settings.html')+btn('Thông báo','quiet','bell','notifications.html')+'</div>'
def reminder(mode='on'):
 off=mode=='off'; error=mode=='error'
 context='<div class="sheet-context">'+header('Sửa nhắc riêng',action=ib('more','Tùy chọn'))+'<img class="cover" src="assets/study.png" alt=""></div><div class="scrim"></div>'
 extra='disabled' if off else 'aria-invalid="true" aria-describedby="reminder-message"' if error else ''
 title='Nhắc riêng đã tắt' if off else 'Chọn ngày và giờ trong tương lai' if error else 'Hôm nay, 20/10/2026 lúc 20:00'
 message='Lịch hằng ngày từ 12/10/2026 được giữ lại. Bookmark vẫn còn trong thư viện.' if off else '19/10/2026 lúc 20:00 đã qua. Hiện tại: 20/10/2026, 09:41.' if error else 'Lịch hằng ngày đã bắt đầu từ 12/10. Nhắc tự động không thay đổi lịch này.'
 return context+'<section class="sheet" aria-label="Sửa nhắc riêng"><div class="handle"></div><header class="header"><div class="grow"><h1>Sửa nhắc riêng</h1><p class="helper">Dành cho “Mẹo học N4”</p></div>'+ib('close','Đóng','detail.html')+'</header><div class="stack"><div class="panel">'+toggle('Bật nhắc riêng','Chỉ nhắc bookmark này',not off)+'</div><div class="two">'+field('Ngày bắt đầu','19/10/2026' if error else '12/10/2026','start',extra=extra)+field('Thời gian','20:00','time',extra=extra)+'</div><div class="field"><span class="legend">Lặp lại</span>'+segment(('Một lần','Hằng ngày','Hằng tuần'),0 if error else 1,off)+'</div><div class="notice" id="reminder-message"><h3 class="'+('error' if error else '')+'">'+title+'</h2><p class="helper detail-description">'+message+'</p></div></div><div class="sheet-actions">'+btn('Lưu thay đổi' if off else 'Lưu lịch nhắc','primary full',extra='disabled' if error else '')+btn('Xóa nhắc riêng','danger full')+'</div></section>'
def share(success=False):
 # Use the real supplied screenshot as contextual host UI, not drawn browser chrome.
 ctx='<div class="sheet-context share-context" aria-hidden="true"><img src="../../Lưu nhanh từ chia sẻ.png" style="width:100%;display:block" alt=""></div><div class="scrim"></div>'
 body=('<div class="stack"><h2>Đã lưu bookmark</h2><p class="muted">Nội dung đã được lưu vào thư viện của bạn.</p><div class="panel"><div class="row"><img class="thumb" src="assets/reading.png" alt=""><div><h3>Đọc 15 phút mỗi ngày</h3><p class="helper">Vietcetera / Liên kết</p><p class="helper">Chưa xem / Học tập</p></div></div></div><p class="helper">Chưa đặt nhắc riêng. Không có lịch nhắc nào được tạo tự động khi lưu.</p>'+btn('Đặt nhắc riêng (không bắt buộc)','full')+'</div><div class="sheet-actions">'+btn('Xem bookmark','primary full')+btn('Đóng','full')+'</div>') if success else '<div class="stack">'+preview(True,link=True)+field('Tên riêng','Đọc 15 phút mỗi ngày',optional=True)+'<div class="field"><span class="legend">Thẻ <span class="optional">Không bắt buộc</span></span>'+tags(('Học tập',),True)+'</div><div class="field"><span class="legend">Đặt nhắc riêng <span class="optional">Không bắt buộc</span></span>'+btn('Không đặt nhắc riêng','full')+'</div><p class="helper">Lưu ở trạng thái Chưa xem. Nhắc riêng là tùy chọn.</p></div><div class="sheet-actions">'+btn('Lưu ngay','primary full','bookmark')+'</div>'
 return ctx+'<section class="sheet"><div class="handle"></div><header class="header">'+icon('bookmark')+'<h1 class="grow">Lưu vào Đã lưu</h1>'+ib('close','Đóng')+'</header>'+body+'</section>'

screens=[
 ('home','Trang chủ',home(),'with-nav'),
 ('share','Lưu nhanh từ chia sẻ',share(),''),
 ('notifications','Thông báo',notifications(),'with-nav'),
 ('edit','Chỉnh sửa bookmark',edit(),'with-action'),
 ('settings','Cài đặt',settings(),'with-nav'),
 ('reminder','Đặt nhắc riêng',reminder(),''),
 ('detail','Chi tiết bookmark',detail(),''),
 ('automatic','Nhắc tự động',automatic(),''),
 ('add','Thêm bookmark',edit(True),'with-action'),
 ('search','Tìm kiếm & lọc',search(),''),
 ('tags','Quản lý thẻ',tag_manager(),''),
 ('schedule','Nhắc riêng theo lịch',schedule(),''),
 ('reminder-error','Nhắc riêng: ngày đã qua',reminder('error'),''),
 ('reminder-off','Nhắc riêng: đã tắt',reminder('off'),''),
 ('delete','Xác nhận xóa bookmark',detail()+'<div class="scrim"></div><section class="modal" role="dialog" aria-label="Xóa bookmark"><h2>Xóa “Mẹo học N4”?</h2><p>Bookmark và lịch nhắc riêng hằng ngày lúc 20:00 của bookmark này sẽ bị xóa. Không thể hoàn tác.</p><div class="stack tight">'+btn('Hủy','full',href='detail.html')+btn('Xóa bookmark','danger-fill full')+'</div></section>',''),
 ('automatic-off','Nhắc tự động: đã tắt',automatic(True),''),
 ('share-success','Chia sẻ: đã lưu',share(True),''),
 ('search-empty','Tìm kiếm: không có kết quả',search(True),''),
]
def doc(title,body):
 return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="SaveCue: bản tinh chỉnh giao diện, chỉ dùng để duyệt thiết kế."><title>'+title+' | SaveCue design proof</title><link rel="stylesheet" href="styles.css"></head><body>'+body+'</body></html>'
for key,title,content,cls in screens:
 (ROOT/f'{key}.html').write_text(doc(title,f'<main class="screen {cls}">{content}</main>'),encoding='utf8')
(ROOT/'manifest.json').write_text(json.dumps([{'id':key,'title':title} for key,title,_,_ in screens],ensure_ascii=False,indent=2),encoding='utf8')
(ROOT/'index.html').write_text(doc('Design review','<main class="gallery"><h1>SaveCue / Refined screens</h1><p>Visual proofs from the supplied PDF. 11 core screens, one additional screen and six state variants. Open a screen for a responsive preview. Controls are design samples; there is no storage, notification scheduling, or external submission.</p><div class="gallery-grid">'+''.join(f'<figure><a href="{key}.html"><img src="screens/{key}.png" alt="{title}"></a><figcaption>{i+1:02d}. {title}</figcaption></figure>' for i,(key,title,_,_) in enumerate(screens))+'</div></main>'),encoding='utf8')
print(f'Wrote {len(screens)} design proofs.')

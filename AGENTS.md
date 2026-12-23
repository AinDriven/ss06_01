# Quy ước dự án

Các quyết định dưới đây bắt buộc tuân thủ khi bổ sung hoặc sửa màn hình. Mỗi mục đều kiểm trực tiếp được trên web/API.

1. **Màu chủ đạo `#b3121b`**: Mọi nút chính (ví dụ "Đặt phòng", "Đặt phòng này") dùng nền `#b3121b` (`rgb(179, 18, 27)`) chữ trắng; mục điều hướng đang chọn dùng chữ `#b3121b` kèm gạch chân `#b3121b`, và tiêu đề brand "Đặt phòng họp" trên header dùng màu `#b3121b`.
2. **Định dạng ngày**: Mọi ngày hiển thị cho người dùng có dạng `DD/MM/YYYY` (ví dụ `14/12/2026`); dữ liệu gửi/nhận qua API và lưu trong SQLite giữ dạng `YYYY-MM-DD` (ví dụ `2026-12-14`).
3. **Danh sách dạng thẻ, không dùng bảng**: Danh sách trên mọi màn ("Phòng họp" và "Lịch của tôi") phải trình bày bằng thẻ (card) đáp ứng tốt trên điện thoại (mobile responsive), không dùng thẻ HTML `<table>`.
4. **Hủy lịch giữ bản ghi (đổi trạng thái)**: Khi hủy lịch, không xóa dòng trong bảng `bookings` của SQLite; chỉ cập nhật trạng thái sang `"Đã hủy"` (ví dụ cột `status = 'cancelled'`). Sau khi tải lại trang, lịch đã hủy vẫn hiện trong "Lịch của tôi" với nhãn "Đã hủy" và không còn nút "Hủy lịch".
5. **Khung giờ đã hủy đặt lại được**: Khi kiểm tra trùng giờ ở `POST /api/bookings` và khi hiển thị khung giờ đã đặt trên màn "Phòng họp", các lịch có trạng thái đã hủy không được tính là đang chiếm phòng (có thể đặt lại đúng khung giờ đó).
6. **Xác nhận trước khi hủy**: Bấm "Hủy lịch" phải hỏi lại người dùng trước khi gửi yêu cầu hủy. Nếu chọn không/giữ lại, lịch không đổi; chỉ khi bấm xác nhận mới đổi trạng thái sang "Đã hủy".
7. **Toàn bộ bằng tiếng Việt**: Mọi nhãn giao diện, nút bấm, trạng thái, hộp thoại xác nhận và thông báo lỗi/thành công cho người dùng đều bằng tiếng Việt.
8. **Không thêm, sửa, xóa phòng họp**: Phòng họp do hành chính quản lý; ứng dụng không có nút, form hoặc API thêm, sửa, xóa phòng.
9. **Một người dùng thử, không đăng nhập**: Người dùng mặc định duy nhất là `Nam`; không tạo màn hình đăng nhập. Màn "Lịch của tôi" chỉ hiển thị lịch của `Nam` (không hiển thị lịch của người khác như `Hà`).
10. **Không chép dữ liệu giả từ mockup**: Không chép dữ liệu minh họa trong ảnh `docs/design/` (như lịch "Ôn tập sprint") hay dữ liệu cứng vào app; toàn bộ danh sách phòng và lịch phải lấy từ SQLite API.
11. **Thanh điều hướng 3 mục trên header**: Theo mockup `docs/design/`, header nằm ngang gồm brand "Đặt phòng họp" và 3 mục: `Đặt phòng` (giữ nguyên form đặt phòng hiện có hoạt động bình thường), `Phòng họp`, và `Lịch của tôi`.
12. **Nội dung thẻ theo mockup `docs/design/`**:
    - Màn **Phòng họp**: có bộ chọn ngày (`DD/MM/YYYY`), mỗi thẻ phòng hiển thị tên phòng, sức chứa (`Sức chứa: X người`), các khung giờ đã đặt trong ngày hoặc `"Còn trống cả ngày"`, và nút chính `"Đặt phòng này"` chuyển sang form đặt phòng đã chọn sẵn phòng (và ngày đó).
    - Màn **Lịch của tôi**: mỗi thẻ lịch hiển thị tiêu đề cuộc họp, tên phòng, `DD/MM/YYYY · HH:MM–HH:MM`, nhãn trạng thái (`"Đã đặt"` nền xanh lá nhạt hoặc `"Đã hủy"` nền xám nhạt), và chỉ hiện nút viền đỏ `#b3121b` `"Hủy lịch"` cho lịch đang `"Đã đặt"`.

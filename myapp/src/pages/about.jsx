import { useState } from 'react';
import { callGraphQL } from '../api';
import { INQUIRY_TYPES } from '../utils/roles';

export default function About() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [type, setType] = useState(INQUIRY_TYPES[0]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      alert('Vui lòng điền đầy đủ họ tên, email và nội dung đề xuất');
      return;
    }
    setSubmitting(true);
    setSubmittedSuccess(false);
    try {
      await callGraphQL(
        `mutation SubmitInquiry(
          $name: String!, $email: String!, $organization: String,
          $type: String!, $message: String!
        ) {
          submitInquiry(
            name: $name, email: $email, organization: $organization,
            type: $type, message: $message
          ) {
            id
          }
        }`,
        {
          name: name.trim(),
          email: email.trim(),
          organization: organization.trim(),
          type,
          message: message.trim(),
        }
      );
      setSubmittedSuccess(true);
      setName('');
      setEmail('');
      setOrganization('');
      setMessage('');
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="p-4 p-md-5 mb-5 rounded-4 bg-body-tertiary border border-secondary-subtle">
        <span className="badge text-bg-primary mb-2 px-3 py-2">Minh bạch & Bền vững</span>
        <h1 className="h2 fw-bold mb-3">Mô hình duy trì & Phát triển Trang web</h1>
        <p className="text-secondary mb-0" style={{ maxWidth: 780 }}>
          Khác với website bán hàng trực tiếp, một cổng thông tin giới thiệu sản phẩm cần cơ chế duy trì rõ ràng về cả <strong>tài chính</strong>, <strong>nội dung</strong> lẫn <strong>kỹ thuật</strong> để hoạt động miễn phí lâu dài mà vẫn giữ được tính khách quan.
        </p>
      </section>

      {/* 4 trụ cột duy trì */}
      <div className="row g-4 mb-5">
        <div className="col-md-6">
          <div className="card h-100 bg-body-tertiary border-secondary-subtle">
            <div className="card-body p-4">
              <span className="badge text-bg-success mb-2">Nguồn thu 01</span>
              <h3 className="h5 fw-bold">Tiếp thị liên kết (Affiliate Marketing)</h3>
              <p className="text-secondary small mb-0">
                Mỗi trang chi tiết sản phẩm gắn nút <strong>“Xem nơi bán chính hãng”</strong> dẫn tới đại lý/sàn TMĐT uy tín và ghi nhận lượt click đối tác. Trang web nhận hoa hồng giới thiệu mà <strong>không làm tăng giá bán</strong> của người dùng.
              </p>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card h-100 bg-body-tertiary border-secondary-subtle">
            <div className="card-body p-4">
              <span className="badge text-bg-warning mb-2">Nguồn thu 02</span>
              <h3 className="h5 fw-bold">Tài trợ & Giới thiệu sản phẩm nổi bật</h3>
              <p className="text-secondary small mb-0">
                Thương hiệu có thể đăng ký gói giới thiệu sản phẩm mới ở khu vực nổi bật. Mọi sản phẩm tài trợ đều gắn nhãn <strong>“Đối tác”</strong> công khai, còn phần đánh giá 1–5 sao của cộng đồng hoàn toàn độc lập.
              </p>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card h-100 bg-body-tertiary border-secondary-subtle">
            <div className="card-body p-4">
              <span className="badge text-bg-info mb-2">Duy trì nội dung</span>
              <h3 className="h5 fw-bold">Đội ngũ Cộng tác viên & Đánh giá cộng đồng</h3>
              <p className="text-secondary small mb-0">
                Hệ thống phân quyền 3 cấp (<strong>Admin – Cộng tác viên – Người dùng</strong>) giúp chia sẻ công việc cập nhật thông số, giá tham khảo liên tục; kết hợp bản tin email hàng tuần để giữ chân người đọc quay lại.
              </p>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card h-100 bg-body-tertiary border-secondary-subtle">
            <div className="card-body p-4">
              <span className="badge text-bg-secondary mb-2">Duy trì kỹ thuật</span>
              <h3 className="h5 fw-bold">Tối ưu chi phí hạ tầng & Sao lưu dữ liệu</h3>
              <p className="text-secondary small mb-0">
                Frontend đóng gói tĩnh triển khai tự động qua <strong>GitHub Actions + GitHub Pages</strong> (chi phí 0đ), Backend gọn nhẹ bằng Node.js + SQLite và hỗ trợ <strong>Xuất bản sao lưu JSON</strong> ngay trong bảng quản trị Admin.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Form đăng ký hợp tác thực tế */}
      <div className="card bg-body-tertiary border-secondary-subtle">
        <div className="card-header fw-semibold">
          Đăng ký hợp tác thương hiệu / Gửi sản phẩm giới thiệu
        </div>
        <div className="card-body p-4">
          {submittedSuccess && (
            <div className="alert alert-success">
              Đã ghi nhận đề xuất hợp tác của bạn! Quản trị viên có thể xem và phản hồi ngay trong mục <strong>Quản trị → Đối tác & Bản tin</strong>.
            </div>
          )}

          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Họ và tên người liên hệ *</label>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nguyễn Văn A"
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Email công việc *</label>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="partner@company.vn"
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Thương hiệu / Đơn vị</label>
              <input
                type="text"
                className="form-control"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Tên công ty hoặc cửa hàng..."
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Hình thức hợp tác</label>
              <select
                className="form-select"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                {INQUIRY_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="col-12">
              <label className="form-label">Nội dung chi tiết *</label>
              <textarea
                className="form-control"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Giới thiệu sản phẩm bạn muốn đăng tải, ngân sách dự kiến hoặc đề xuất liên kết..."
                required
              />
            </div>
            <div className="col-12">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Đang gửi đề xuất...' : 'Gửi yêu cầu hợp tác'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

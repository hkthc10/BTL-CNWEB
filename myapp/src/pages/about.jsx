import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { callGraphQL } from '../api';

export default function About() {
  const [productCount, setProductCount] = useState(0);
  const [userCount, setUserCount] = useState(0);
  const [latestDate, setLatestDate] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const productData = await callGraphQL(`
          query {
            products {
              id
              createdAt
            }
          }
        `);
        const userData = await callGraphQL(`
          query {
            users {
              name
            }
          }
        `);
        const list = productData.products || [];
        setProductCount(list.length);
        setUserCount((userData.users || []).length);

        if (list.length > 0) {
          const newest = list.reduce((a, b) => {
            const ta = a.createdAt ? new Date(a.createdAt).getTime() : Number(a.id) || 0;
            const tb = b.createdAt ? new Date(b.createdAt).getTime() : Number(b.id) || 0;
            return tb > ta ? b : a;
          });
          const d = newest.createdAt ? new Date(newest.createdAt) : new Date(Number(newest.id));
          if (!Number.isNaN(d.getTime())) {
            setLatestDate(d.toLocaleDateString('vi-VN'));
          }
        }
      } catch (err) {
        if (err.message === 'Failed to fetch') {
          console.log(err);
        } else {
          alert(err.message);
        }
      }
    };

    fetchStats();
  }, []);

  return (
    <div>
      <h2>Giới thiệu trang web</h2>
      <p className="text-secondary mt-2">
        Đây là website giới thiệu thông tin các sản phẩm công nghệ, hỗ trợ tìm kiếm, sắp xếp theo tên/ngày đăng và phân quyền người dùng (Guest, User, Staff/Mod, Admin).
      </p>

      <div className="row g-3 mt-3">
        <div className="col-md-4">
          <div className="p-3 border rounded text-center" style={{ backgroundColor: '#23242d' }}>
            <div className="text-secondary" style={{ fontSize: '14px' }}>Tổng số sản phẩm</div>
            <h3 className="mt-1 mb-0">{productCount}</h3>
          </div>
        </div>
        <div className="col-md-4">
          <div className="p-3 border rounded text-center" style={{ backgroundColor: '#23242d' }}>
            <div className="text-secondary" style={{ fontSize: '14px' }}>Thành viên đã đăng ký</div>
            <h3 className="mt-1 mb-0">{userCount}</h3>
          </div>
        </div>
        <div className="col-md-4">
          <div className="p-3 border rounded text-center" style={{ backgroundColor: '#23242d' }}>
            <div className="text-secondary" style={{ fontSize: '14px' }}>Cập nhật sản phẩm gần nhất</div>
            <h3 className="mt-1 mb-0">{latestDate || 'Chưa có'}</h3>
          </div>
        </div>
      </div>

      <div className="p-3 border rounded mt-4" style={{ backgroundColor: '#23242d' }}>
        <h5>Hướng dẫn nhanh</h5>
        <ul className="mb-2 mt-2" style={{ fontSize: '15px' }}>
          <li><strong>Guest:</strong> Xem trang chủ, danh sách sản phẩm, tìm kiếm và sắp xếp sản phẩm.</li>
          <li><strong>User:</strong> Gửi yêu cầu thêm sản phẩm mới trong tab Thêm sản phẩm.</li>
          <li><strong>Staff/Mod:</strong> Thêm, chỉnh sửa, xóa sản phẩm và duyệt yêu cầu từ người dùng.</li>
          <li><strong>Admin:</strong> Toàn quyền quản lý sản phẩm và phân quyền tài khoản trong tab Quản lý Role.</li>
        </ul>
        <Link to="/products" className="btn btn-primary btn-sm mt-2">
          Khám phá sản phẩm →
        </Link>
      </div>
    </div>
  );
}

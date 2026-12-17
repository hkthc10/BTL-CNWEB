import { useContext, useEffect, useState } from 'react';
import { callGraphQL } from '../api';
import { AppContext } from '../context/AppContext';
import defaultImg from '../assets/DefaultImg.png';

export default function ApproveProducts() {
  const [requests, setRequests] = useState([]);
  const { user } = useContext(AppContext);
  const isStaffOrAdmin = (user?.rank ?? 0) >= 1;

  useEffect(() => {
    if (!isStaffOrAdmin) return;

    const fetchRequests = async () => {
      try {
        const data = await callGraphQL(`
          query {
            productRequests {
              id
              name
              image
              description
              requestedBy
            }
          }
        `);
        setRequests(data.productRequests || []);
      } catch (err) {
        if (err.message === 'Failed to fetch') {
          console.log(err);
        } else {
          alert(err.message);
        }
      }
    };

    fetchRequests();
  }, [isStaffOrAdmin]);

  const handleApprove = async (id) => {
    try {
      await callGraphQL(
        `
          mutation($id: ID!) {
            approveProductRequest(id: $id) {
              id
              name
            }
          }
        `,
        { id }
      );
      setRequests(requests.filter((r) => r.id !== id));
      alert("Đã duyệt và thêm sản phẩm!");
    } catch (err) {
      if (err.message === 'Failed to fetch') {
        console.log(err);
      } else {
        alert(err.message);
      }
    }
  };

  const handleReject = async (id) => {
    try {
      await callGraphQL(
        `
          mutation($id: ID!) {
            rejectProductRequest(id: $id)
          }
        `,
        { id }
      );
      setRequests(requests.filter((r) => r.id !== id));
      alert("Đã từ chối yêu cầu!");
    } catch (err) {
      if (err.message === 'Failed to fetch') {
        console.log(err);
      } else {
        alert(err.message);
      }
    }
  };

  if (!isStaffOrAdmin) {
    return <p>Bạn không có quyền truy cập trang này.</p>;
  }

  return (
    <div>
      <h2>Duyệt yêu cầu thêm sản phẩm</h2>
      {requests.length === 0 ? (
        <p className="mt-3">Không có yêu cầu nào đang chờ duyệt.</p>
      ) : (
        <div className="d-flex flex-column gap-3 mt-3">
          {requests.map((req) => (
            <div
              key={req.id}
              className="d-flex align-items-center justify-content-between p-3 border rounded bg-dark"
            >
              <div className="d-flex align-items-center gap-3">
                <img
                  src={req.image || defaultImg}
                  alt={req.name}
                  style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                />
                <div>
                  <h5 className="mb-1">{req.name}</h5>
                  <p className="mb-1 text-secondary">{req.description || 'Không có mô tả'}</p>
                  <small className="text-info">Người gửi: {req.requestedBy}</small>
                </div>
              </div>
              <div className="d-flex gap-2">
                <button className="btn btn-success btn-sm" onClick={() => handleApprove(req.id)}>
                  Duyệt
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => handleReject(req.id)}>
                  Từ chối
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

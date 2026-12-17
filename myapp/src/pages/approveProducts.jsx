import { useContext, useEffect, useRef, useState } from 'react';
import { callGraphQL } from '../api';
import { AppContext } from '../context/AppContext';
import defaultImg from '../assets/DefaultImg.png';

export default function ApproveProducts() {
  const [requests, setRequests] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editImage, setEditImage] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const editNameRef = useRef(null);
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

  useEffect(() => {
    if (editingId) {
      editNameRef.current?.focus();
    }
  }, [editingId]);

  const startEdit = (req) => {
    setEditingId(req.id);
    setEditName(req.name);
    setEditImage(req.image || '');
    setEditDescription(req.description || '');
  };

  const handleSaveEdit = async (id) => {
    if (!editName.trim()) {
      alert("Vui lòng nhập tên sản phẩm");
      editNameRef.current?.focus();
      return;
    }
    try {
      const data = await callGraphQL(
        `
          mutation($id: ID!, $name: String!, $image: String!, $description: String) {
            editProductRequest(id: $id, name: $name, image: $image, description: $description) {
              id
              name
              image
              description
              requestedBy
            }
          }
        `,
        { id, name: editName, image: editImage, description: editDescription }
      );
      setRequests(requests.map((r) => (r.id === id ? data.editProductRequest : r)));
      setEditingId(null);
      alert("Đã cập nhật yêu cầu!");
    } catch (err) {
      if (err.message === 'Failed to fetch') {
        console.log(err);
      } else {
        alert(err.message);
      }
    }
  };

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
      if (editingId === id) setEditingId(null);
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
      if (editingId === id) setEditingId(null);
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
              className="p-3 border rounded bg-dark"
            >
              {editingId === req.id ? (
                <div className="d-flex flex-column gap-2">
                  <div>
                    <label className="form-label mb-1">Tên sản phẩm</label>
                    <input
                      ref={editNameRef}
                      type="text"
                      className="form-control form-control-sm"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="form-label mb-1">Link ảnh</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={editImage}
                      onChange={(e) => setEditImage(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="form-label mb-1">Mô tả</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                    />
                  </div>
                  <div className="d-flex gap-2 mt-2">
                    <button className="btn btn-primary btn-sm" onClick={() => handleSaveEdit(req.id)}>
                      Lưu
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={() => setEditingId(null)}>
                      Hủy
                    </button>
                  </div>
                </div>
              ) : (
                <div className="d-flex align-items-center justify-content-between">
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
                    <button className="btn btn-warning btn-sm" onClick={() => startEdit(req)}>
                      Sửa
                    </button>
                    <button className="btn btn-success btn-sm" onClick={() => handleApprove(req.id)}>
                      Duyệt
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleReject(req.id)}>
                      Từ chối
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

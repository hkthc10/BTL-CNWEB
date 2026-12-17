import { useContext, useEffect, useState } from 'react';
import { callGraphQL } from '../api';
import { AppContext } from '../context/AppContext';

export default function ManageRoles() {
  const [users, setUsers] = useState([]);
  const { user } = useContext(AppContext);
  const isAdmin = (user?.rank ?? 0) === 2;

  useEffect(() => {
    if (!isAdmin) return;

    const fetchUsers = async () => {
      try {
        const data = await callGraphQL(`
          query {
            users {
              name
              email
              rank
            }
          }
        `);
        setUsers(data.users || []);
      } catch (err) {
        if (err.message === 'Failed to fetch') {
          console.log(err);
        } else {
          alert(err.message);
        }
      }
    };

    fetchUsers();
  }, [isAdmin]);

  const handleChangeRole = async (targetEmail, newRank) => {
    try {
      const res = await callGraphQL(
        `
          mutation SetUserRank($identify: Identify!, $rank: Int!) {
            setUserRank(identify: $identify, rank: $rank)
          }
        `,
        {
          identify: { email: targetEmail },
          rank: Number(newRank),
        }
      );

      if (!res?.setUserRank) {
        alert("Không tìm thấy người dùng trên server!");
        return;
      }

      setUsers(users.map((u) => (u.email === targetEmail ? { ...u, rank: Number(newRank) } : u)));
      alert("Đã cập nhật Role thành công!");
    } catch (err) {
      if (err.message === 'Failed to fetch') {
        console.log(err);
      } else {
        alert(err.message);
      }
    }
  };

  if (!isAdmin) {
    return <p>Chỉ Admin mới có quyền truy cập trang này.</p>;
  }

  return (
    <div>
      <h2>Quản lý Role người dùng</h2>
      {users.length === 0 ? (
        <p className="mt-3">Chưa có người dùng nào.</p>
      ) : (
        <div className="d-flex flex-column gap-2 mt-3">
          {users.map((u) => {
            const isSelf = u.email === user?.email;
            return (
              <div
                key={u.email}
                className="d-flex align-items-center justify-content-between p-3 border rounded bg-dark"
              >
                <div>
                  <div className="fw-semibold">
                    {u.name} {isSelf && <span className="badge bg-info text-dark ms-1">Bạn</span>}
                  </div>
                  <small className="text-secondary">{u.email}</small>
                </div>
                <select
                  className="form-select form-select-sm"
                  style={{ width: '150px' }}
                  value={u.rank}
                  disabled={isSelf}
                  onChange={(e) => handleChangeRole(u.email, e.target.value)}
                >
                  <option value={0}>User</option>
                  <option value={1}>Staff/Mod</option>
                  <option value={2}>Admin</option>
                </select>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

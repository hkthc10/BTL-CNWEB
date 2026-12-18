import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { callGraphQL } from "../api";
import { AppContext } from "../context/AppContext";
import defaultImg from "../assets/DefaultImg.png";

export default function ItemDetail() {
    const [searchParams] = useSearchParams();
    const id = searchParams.get("id");
    const [itemName, setItemName] = useState('');
    const [itemImage, setItemImage] = useState('');
    const [itemDescription, setItemDescription] = useState('');
    const [itemCreatedAt, setItemCreatedAt] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState('');
    const [editImage, setEditImage] = useState('');
    const [editDescription, setEditDescription] = useState('');
    const editNameRef = useRef(null);
    const { user } = useContext(AppContext);
    const navigate = useNavigate();
    const isStaffOrAdmin = (user?.rank ?? 0) >= 1;

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const data = await callGraphQL(`
              query($id: ID!) {
                product(id: $id) {
                  id
                  name
                  image
                  description
                  createdAt
                }
              }`,
                    { id }
                );
                setItemName(data.product?.name || "");
                setItemImage(data.product?.image || "");
                setItemDescription(data.product?.description || "");
                setItemCreatedAt(data.product?.createdAt || "");
            } catch (err) {
                if (err.message === 'Failed to fetch') {
                    console.log(err);
                } else {
                    alert(err.message);
                }
            }
        };

        fetchProduct();
    }, [id]);

    useEffect(() => {
        if (isEditing) {
            editNameRef.current?.focus();
        }
    }, [isEditing]);

    const startEdit = () => {
        setEditName(itemName);
        setEditImage(itemImage);
        setEditDescription(itemDescription);
        setIsEditing(true);
    };

    const handleSave = async () => {
        if (!editName.trim()) {
            alert("Vui lòng nhập tên sản phẩm");
            editNameRef.current?.focus();
            return;
        }
        try {
            const data = await callGraphQL(
                `
                mutation($id: ID!, $name: String!, $image: String!, $description: String) {
                    editProduct(id: $id, name: $name, image: $image, description: $description) {
                        id
                        name
                        image
                        description
                    }
                }`,
                {
                    id,
                    name: editName,
                    image: editImage,
                    description: editDescription,
                }
            );
            setItemName(data.editProduct?.name || "");
            setItemImage(data.editProduct?.image || "");
            setItemDescription(data.editProduct?.description || "");
            setIsEditing(false);
            alert("Cập nhật sản phẩm thành công!");
        } catch (err) {
            if (err.message === 'Failed to fetch') {
                console.log(err);
            } else {
                alert(err.message);
            }
        }
    };

    const handleDelete = async () => {
        if (!window.confirm("Bạn có chắc muốn xóa sản phẩm này?")) {
            return;
        }
        try {
            const data = await callGraphQL(
                `
                mutation($id: ID!) {
                    delProduct(id: $id)
                }`,
                { id }
            );
            if (!data?.delProduct) {
                alert("Không tìm thấy sản phẩm để xóa!");
                return;
            }
            alert("Xóa sản phẩm thành công!");
            navigate('/products');
        } catch (err) {
            if (err.message === 'Failed to fetch') {
                console.log(err);
            } else {
                alert(err.message);
            }
        }
    };

    return (
        <div>
            <button
                className="btn btn-outline-light btn-sm mb-3"
                onClick={() => navigate('/products')}
            >
                ← Quay lại
            </button>
            {isEditing ? (
                <div className="p-3 border rounded bg-dark" style={{ maxWidth: '500px' }}>
                    <h3 className="mb-3">Chỉnh sửa sản phẩm</h3>
                    <div className="mb-2">
                        <label className="form-label">Tên sản phẩm</label>
                        <input
                            ref={editNameRef}
                            type="text"
                            className="form-control"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                        />
                    </div>
                    <div className="mb-2">
                        <label className="form-label">Link ảnh</label>
                        <input
                            type="text"
                            className="form-control"
                            value={editImage}
                            onChange={(e) => setEditImage(e.target.value)}
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Mô tả</label>
                        <input
                            type="text"
                            className="form-control"
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                        />
                    </div>
                    <div className="d-flex gap-2">
                        <button className="btn btn-primary btn-sm" onClick={handleSave}>Lưu</button>
                        <button className="btn btn-secondary btn-sm" onClick={() => setIsEditing(false)}>Hủy</button>
                    </div>
                </div>
            ) : (
                <div>
                    <img
                        src={itemImage || defaultImg}
                        alt={itemName}
                        style={{ maxWidth: '300px', maxHeight: '300px', objectFit: 'cover', marginBottom: '15px' }}
                    />
                    <h1>{itemName}</h1>
                    {itemCreatedAt && (
                        <p className="text-secondary mb-2" style={{ fontSize: '14px' }}>
                            Ngày đăng: {new Date(itemCreatedAt).toLocaleDateString('vi-VN')}
                        </p>
                    )}
                    <p>{itemDescription}</p>
                    {isStaffOrAdmin && (
                        <div className="d-flex gap-2 mt-3">
                            <button className="btn btn-warning btn-sm" onClick={startEdit}>
                                Chỉnh sửa
                            </button>
                            <button className="btn btn-danger btn-sm" onClick={handleDelete}>
                                Xóa sản phẩm
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

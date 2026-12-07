import { useContext, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { callGraphQL } from '../api';
import { AppContext } from '../context/AppContext';
import {
  askProductAdvisor,
  getSavedGeminiKey,
  saveGeminiKey,
} from '../utils/aiAdvisor';
import { formatPrice } from '../utils/roles';

const QUICK_PROMPTS = [
  'Gợi ý sản phẩm dưới 5 triệu',
  'Sản phẩm nào đánh giá cao nhất?',
  'Tư vấn thiết bị làm việc & lập trình',
  'So sánh 2 sản phẩm nổi bật',
];

export default function AIChatWidget() {
  const [open, setOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [apiKeyDraft, setApiKeyDraft] = useState(() => getSavedGeminiKey());
  const [hasKey, setHasKey] = useState(() => Boolean(getSavedGeminiKey()));

  const [products, setProducts] = useState([]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      provider: 'Smart AI',
      text: 'Xin chào! Tôi là Trợ lý AI Tư vấn Sản phẩm. Bạn muốn tìm sản phẩm theo mức giá, nhu cầu hay so sánh mẫu nào?',
      products: [],
    },
  ]);

  const { toggleCompare, isCompared } = useContext(AppContext);
  const location = useLocation();
  const navigate = useNavigate();
  const listRef = useRef(null);

  useEffect(() => {
    if (!open || products.length > 0) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await callGraphQL(`
          query {
            products {
              id name description category brand price specs views avgRating reviewCount
            }
          }
        `);
        if (!cancelled) setProducts(data.products || []);
      } catch {
        // Bỏ qua nếu backend chưa chạy
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, products.length]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, thinking, open]);

  const getCurrentViewingProduct = () => {
    if (location.pathname !== '/itemDetail') return null;
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    if (!id) return null;
    return products.find((p) => String(p.id) === String(id)) || null;
  };

  const handleSend = async (questionText) => {
    const q = String(questionText ?? input).trim();
    if (!q || thinking) return;

    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setInput('');
    setThinking(true);

    try {
      let catalog = products;
      if (catalog.length === 0) {
        const data = await callGraphQL(`
          query {
            products {
              id name description category brand price specs views avgRating reviewCount
            }
          }
        `).catch(() => ({ products: [] }));
        catalog = data.products || [];
        setProducts(catalog);
      }

      const currentProduct = getCurrentViewingProduct();
      const reply = await askProductAdvisor(q, catalog, currentProduct);
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          provider: reply.provider,
          text: reply.text,
          products: reply.products || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'ai', provider: 'Smart AI', text: `Xin lỗi, đã xảy ra lỗi: ${err.message}`, products: [] },
      ]);
    } finally {
      setThinking(false);
    }
  };

  const handleSaveKey = (e) => {
    e.preventDefault();
    saveGeminiKey(apiKeyDraft);
    const saved = Boolean(apiKeyDraft.trim());
    setHasKey(saved);
    setShowSettings(false);
    setMessages((prev) => [
      ...prev,
      {
        role: 'ai',
        provider: saved ? 'Gemini AI' : 'Smart AI',
        text: saved
          ? 'Đã bật chế độ kết nối Gemini 2.5 Flash với dữ liệu sản phẩm trực tiếp!'
          : 'Đã chuyển về chế độ Smart AI nội bộ (không cần API key).',
        products: [],
      },
    ]);
  };

  return (
    <>
      <button
        type="button"
        className="ai-fab btn btn-primary rounded-pill shadow-lg d-flex align-items-center gap-2 px-3 py-2"
        onClick={() => setOpen((v) => !v)}
        aria-label="Mở Trợ lý AI Tư vấn Sản phẩm"
      >
        <span>✨</span>
        <span className="fw-semibold small">{open ? 'Đóng AI' : 'Trợ lý AI'}</span>
      </button>

      {open && (
        <div className="ai-chat-panel card bg-body-tertiary border-secondary-subtle shadow-lg">
          <div className="card-header d-flex justify-content-between align-items-center py-2 px-3">
            <div>
              <div className="fw-bold small d-flex align-items-center gap-1">
                <span>✨ Trợ lý AI Tư vấn</span>
                <span className={`badge ${hasKey ? 'text-bg-success' : 'text-bg-primary'}`}>
                  {hasKey ? 'Gemini' : 'Smart AI'}
                </span>
              </div>
              <div className="text-secondary" style={{ fontSize: '0.72rem' }}>
                Hỏi giá, thông số, so sánh sản phẩm
              </div>
            </div>
            <div className="d-flex gap-1">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm py-0 px-2"
                onClick={() => setShowSettings((s) => !s)}
                title="Cấu hình Gemini API Key (tùy chọn)"
              >
                ⚙
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm py-0 px-2"
                onClick={() => setOpen(false)}
                title="Đóng"
              >
                ✕
              </button>
            </div>
          </div>

          {showSettings && (
            <form
              onSubmit={handleSaveKey}
              className="p-2 px-3 border-bottom border-secondary-subtle bg-body-secondary small"
            >
              <label className="form-label mb-1 fw-semibold" style={{ fontSize: '0.78rem' }}>
                Google Gemini API Key (tùy chọn — lưu cục bộ trên trình duyệt)
              </label>
              <div className="d-flex gap-1">
                <input
                  type="password"
                  className="form-control form-control-sm"
                  placeholder="AIza... (để trống để dùng Smart AI)"
                  value={apiKeyDraft}
                  onChange={(e) => setApiKeyDraft(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm text-nowrap">
                  Lưu
                </button>
              </div>
            </form>
          )}

          <div ref={listRef} className="ai-chat-messages p-3 d-flex flex-column gap-2">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`d-flex flex-column ${
                  msg.role === 'user' ? 'align-items-end' : 'align-items-start'
                }`}
              >
                <div
                  className={`p-2 px-3 rounded-3 small ${
                    msg.role === 'user'
                      ? 'bg-primary text-white'
                      : 'bg-body-secondary text-body border border-secondary-subtle'
                  }`}
                  style={{ maxWidth: '90%', whiteSpace: 'pre-line' }}
                >
                  {msg.text}
                </div>

                {msg.products && msg.products.length > 0 && (
                  <div className="d-flex flex-column gap-1 mt-2 w-100">
                    {msg.products.map((p) => (
                      <div
                        key={p.id}
                        className="p-2 rounded border border-secondary-subtle bg-body d-flex justify-content-between align-items-center gap-2"
                      >
                        <div className="min-w-0">
                          <div className="fw-semibold small text-truncate">{p.name}</div>
                          <div className="text-primary fw-semibold" style={{ fontSize: '0.76rem' }}>
                            {formatPrice(p.price)} • ★ {p.avgRating > 0 ? p.avgRating.toFixed(1) : 'Mới'}
                          </div>
                        </div>
                        <div className="d-flex gap-1 flex-shrink-0">
                          <button
                            type="button"
                            className={`btn btn-sm py-0 px-2 ${
                              isCompared(p.id) ? 'btn-secondary' : 'btn-outline-secondary'
                            }`}
                            onClick={() => toggleCompare(p.id)}
                            title="So sánh"
                          >
                            ⚖
                          </button>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm py-0 px-2"
                            onClick={() => {
                              navigate(`/itemDetail?id=${p.id}`);
                              setOpen(false);
                            }}
                          >
                            Xem
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {thinking && (
              <div className="small text-secondary fst-italic">✨ AI đang phân tích sản phẩm...</div>
            )}
          </div>

          <div className="px-3 pb-2 d-flex flex-wrap gap-1">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                className="btn btn-outline-secondary rounded-pill py-0 px-2"
                style={{ fontSize: '0.72rem' }}
                onClick={() => handleSend(qp)}
                disabled={thinking}
              >
                {qp}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="card-footer bg-transparent border-top border-secondary-subtle p-2 d-flex gap-2"
          >
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Hỏi AI tư vấn sản phẩm..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={thinking}
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={thinking || !input.trim()}>
              Gửi
            </button>
          </form>
        </div>
      )}
    </>
  );
}

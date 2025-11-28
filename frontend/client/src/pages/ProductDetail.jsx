import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Heart, ChevronLeft } from "lucide-react";
import { productsApi } from "../api/clientApi";

export default function ProductDetail() {
  const { id } = useParams(); // productId
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  const [assets, setAssets] = useState([]);
  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [selectedColorId, setSelectedColorId] = useState(null);
  const [selectedSizeId, setSelectedSizeId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ======= Lấy dữ liệu từ API =======
  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await productsApi.detail(id);
        // backend: { product, variants, assets }
        const data = res.data || {};

        setProduct(data.product || null);
        setVariants(Array.isArray(data.variants) ? data.variants : []);
        setAssets(Array.isArray(data.assets) ? data.assets : []);

        const firstImage =
          data.assets?.[0]?.url ||
          data.product?.thumbnail ||
          "https://via.placeholder.com/400x500?text=No+Image";
        setSelectedImage(firstImage);
      } catch (err) {
        console.error(err);
        setError("Không tải được chi tiết sản phẩm.");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchDetail();
  }, [id]);

  // ======= Tạo danh sách màu / size từ variants =======
  const colorOptions = useMemo(() => {
    const map = new Map();
    variants.forEach((v) => {
      const colorId =
        v.color?._id ?? v.colorId ?? v.color_id ?? v.colorID ?? v.color;
      const colorName =
        v.color?.name ?? v.colorName ?? v.color_name ?? v.color ?? "Màu khác";

      if (!colorId) return;
      if (!map.has(String(colorId))) {
        map.set(String(colorId), { id: String(colorId), name: colorName });
      }
    });
    return Array.from(map.values());
  }, [variants]);

  const sizeOptions = useMemo(() => {
    const map = new Map();
    variants.forEach((v) => {
      const sizeId =
        v.size?._id ?? v.sizeId ?? v.size_id ?? v.sizeID ?? v.size;
      const sizeName =
        v.size?.name ?? v.sizeName ?? v.size_name ?? v.size ?? "Size khác";

      if (!sizeId) return;
      if (!map.has(String(sizeId))) {
        map.set(String(sizeId), { id: String(sizeId), name: sizeName });
      }
    });
    return Array.from(map.values());
  }, [variants]);

  // Auto chọn màu/size đầu tiên khi đã có danh sách
  useEffect(() => {
    if (colorOptions.length > 0 && !selectedColorId) {
      setSelectedColorId(colorOptions[0].id);
    }
  }, [colorOptions, selectedColorId]);

  useEffect(() => {
    if (sizeOptions.length > 0 && !selectedSizeId) {
      setSelectedSizeId(sizeOptions[0].id);
    }
  }, [sizeOptions, selectedSizeId]);

  // Tìm variant ứng với màu + size hiện tại
  const selectedVariant = useMemo(() => {
    if (!variants.length) return null;

    return (
      variants.find((v) => {
        const vColorId =
          v.color?._id ?? v.colorId ?? v.color_id ?? v.colorID ?? v.color;
        const vSizeId =
          v.size?._id ?? v.sizeId ?? v.size_id ?? v.sizeID ?? v.size;

        const colorMatch = selectedColorId
          ? String(vColorId) === String(selectedColorId)
          : true;
        const sizeMatch = selectedSizeId
          ? String(vSizeId) === String(selectedSizeId)
          : true;

        return colorMatch && sizeMatch;
      }) || null
    );
  }, [variants, selectedColorId, selectedSizeId]);

  const displayColorName = useMemo(() => {
    if (!selectedVariant) return "";
    return (
      selectedVariant.color?.name ??
      selectedVariant.colorName ??
      selectedVariant.color ??
      ""
    );
  }, [selectedVariant]);

  const displaySizeName = useMemo(() => {
    if (!selectedVariant) return "";
    return (
      selectedVariant.size?.name ??
      selectedVariant.sizeName ??
      selectedVariant.size ??
      ""
    );
  }, [selectedVariant]);

  // ======= Tính giá hiển thị =======
  const computePrice = () => {
    const base = Number(product?.price || 0);
    if (!selectedVariant) return base;

    const variantPrice =
      selectedVariant.finalPrice ??
      selectedVariant.price ??
      (base + Number(selectedVariant.priceDiff || 0));

    return Number(variantPrice || base);
  };

  const formatPrice = (value) =>
    Number(value || 0).toLocaleString("vi-VN") + "₫";

  // ======= Thêm vào giỏ (tạm thời vẫn dùng localStorage) =======
  const handleAddToCartLocal = () => {
    if (!product) return;

    if (!selectedVariant) {
      alert("Hiện chưa có biến thể phù hợp cho màu/size đang chọn.");
      return;
    }

    const linePrice = computePrice();
    const productItemId =
      selectedVariant._id ??
      selectedVariant.productItemId ??
      selectedVariant.product_item_id;

    const colorName = displayColorName;
    const sizeName = displaySizeName;

    const cartRaw = localStorage.getItem("cart");
    let cart = [];
    try {
      cart = cartRaw ? JSON.parse(cartRaw) : [];
      if (!Array.isArray(cart)) cart = [];
    } catch {
      cart = [];
    }

    // Để không phá vỡ Cart.jsx cũ, vẫn dùng id = product._id
    const existingIndex = cart.findIndex(
      (item) =>
        item.id === product._id &&
        item.productItemId === productItemId &&
        item.colorName === colorName &&
        item.sizeName === sizeName
    );

    if (existingIndex >= 0) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({
        id: product._id,
        productId: product._id,
        productItemId,
        name: product.name,
        price: linePrice,
        image: selectedImage,
        colorName,
        sizeName,
        quantity,
      });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    alert("Đã thêm vào giỏ hàng (đang dùng localStorage).");
  };

  const handleBuyNow = () => {
    handleAddToCartLocal();
    navigate("/cart");
  };

  // ======= UI trạng thái loading / error =======
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF8E7]">
        <p className="text-sm text-gray-600">Đang tải sản phẩm...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FFF8E7] text-center px-4">
        <p className="text-red-500 mb-2">{error || "Không tìm thấy sản phẩm."}</p>
        <button
          onClick={() => navigate("/shop")}
          className="px-4 py-2 bg-[#8b5a1e] text-white rounded-lg hover:bg-[#a76d2b] transition"
        >
          Quay lại Shop
        </button>
      </div>
    );
  }

  const finalPrice = computePrice();

  return (
    <div className="min-h-screen bg-[#FFF8E7] py-8 md:py-10">
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        {/* nút quay lại */}
        <button
          onClick={() => navigate(-1)}
          className="mb-4 inline-flex items-center text-sm text-[#6b4e1c] hover:text-[#8b5a1e]"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Quay lại
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Hình ảnh */}
          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-2xl shadow p-4 flex items-center justify-center">
              <img
                src={selectedImage}
                alt={product.name}
                className="max-h-[420px] object-contain"
              />
            </div>

            {/* Thumbnails */}
            <div className="flex gap-3 overflow-x-auto custom-scrollbar">
              {assets.map((img) => (
                <button
                  key={img._id}
                  onClick={() => setSelectedImage(img.url)}
                  className={`w-20 h-24 rounded-xl overflow-hidden border ${selectedImage === img.url
                    ? "border-[#8b5a1e]"
                    : "border-transparent"
                    }`}
                >
                  <img
                    src={img.url}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Thông tin */}
          <div className="bg-white rounded-2xl shadow p-6 flex flex-col gap-4">
            <div className="flex justify-between items-start gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-[#4b3b27]">
                  {product.name}
                </h1>
                <p className="mt-2 text-[#8b5a1e] text-xl md:text-2xl font-extrabold">
                  {formatPrice(finalPrice)}
                </p>
              </div>
              <button className="p-2 rounded-full border border-[#8b5a1e] hover:bg-[#fde68a] shadow">
                <Heart size={20} className="text-[#8b5a1e]" />
              </button>
            </div>

            {/* Mô tả */}
            {product.description && (
              <p className="text-sm text-[#6b4e1c] leading-relaxed">
                {product.description}
              </p>
            )}

            {/* Chọn màu */}
            {colorOptions.length > 0 && (
              <div className="mt-2">
                <p className="text-sm font-medium text-[#4b3b27] mb-1">
                  Màu sắc:
                </p>
                <div className="flex flex-wrap gap-2">
                  {colorOptions.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedColorId(c.id)}
                      className={`px-3 py-1.5 text-xs rounded-full border ${String(selectedColorId) === String(c.id)
                        ? "bg-[#8b5a1e] text-white border-[#8b5a1e]"
                        : "bg-white text-[#4b3b27] border-[#e6c97b] hover:bg-[#fef3c7]"
                        }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Chọn size */}
            {sizeOptions.length > 0 && (
              <div className="mt-2">
                <p className="text-sm font-medium text-[#4b3b27] mb-1">
                  Kích thước:
                </p>
                <div className="flex flex-wrap gap-2">
                  {sizeOptions.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSizeId(s.id)}
                      className={`px-3 py-1.5 text-xs rounded-full border ${String(selectedSizeId) === String(s.id)
                        ? "bg-[#8b5a1e] text-white border-[#8b5a1e]"
                        : "bg-white text-[#4b3b27] border-[#e6c97b] hover:bg-[#fef3c7]"
                        }`}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Thông tin variant & tồn kho */}
            {selectedVariant && (
              <div className="mt-1 text-xs text-[#6b4e1c] space-y-1">
                {displayColorName && (
                  <p>
                    Màu đang chọn:{" "}
                    <span className="font-semibold">{displayColorName}</span>
                  </p>
                )}
                {displaySizeName && (
                  <p>
                    Size đang chọn:{" "}
                    <span className="font-semibold">{displaySizeName}</span>
                  </p>
                )}
                {typeof selectedVariant.stock !== "undefined" && (
                  <p>
                    Tồn kho:{" "}
                    <span className="font-semibold">
                      {selectedVariant.stock}
                    </span>
                  </p>
                )}
              </div>
            )}

            {/* Số lượng */}
            <div className="flex items-center gap-3 mt-3">
              <span className="text-sm text-[#4b3b27]">Số lượng:</span>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.max(1, Number(e.target.value) || 1))
                }
                className="w-16 border border-[#e6c97b] rounded px-2 py-1 text-center text-sm"
              />
            </div>

            {/* Nút hành động */}
            <div className="flex flex-col sm:flex-row gap-3 mt-4">
              <button
                onClick={handleAddToCartLocal}
                className="flex-1 px-4 py-3 bg-[#8b5a1e] text-white rounded-lg hover:bg-[#a76d2b] text-sm font-medium shadow"
              >
                Thêm vào giỏ hàng
              </button>
              <button
                onClick={handleBuyNow}
                className="flex-1 px-4 py-3 bg-[#fde68a] text-[#4b3b27] rounded-lg hover:bg-[#fcd34d] text-sm font-medium shadow"
              >
                Mua ngay
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

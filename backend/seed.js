// backend/seed.js
import 'dotenv/config';
import mongoose from 'mongoose';
import slug from 'mongoose-slug-updater';
import bcrypt from 'bcrypt';

// Đăng ký plugin slug TOÀN CỤC (dù seed này đã tự slugify, vẫn nên bật để app dùng bình thường)
mongoose.plugin(slug);
mongoose.set('strictQuery', true);

// ====== IMPORT MODELS (ESM, nhớ đuôi .js) ======
import Account from './models/accounts.model.js';
import Assets from './models/assets.model.js';
import Cart from './models/carts.model.js';
import ColorProduct from './models/colorProduct.model.js';
import Customer from './models/customers.model.js';
import Order from './models/order.model.js';
import OTP from './models/otp.model.js';
import Path from './models/paths.model.js';
import Product from './models/products.model.js';
import ProductItem from './models/product-items.model.js';
import ProductAssets from './models/productAssets.model.js';
import ProductCategory from './models/productsCategories.model.js';
import Review from './models/reviews.model.js';
import Role from './models/roles.model.js';
import SizeProduct from './models/sizeProduct.model.js';

// Enums (file JS, KHÔNG phải TS)
import { STATUS, STATUS_ORDER } from './constants/enum.js';

// ====== UTILS ======
function slugify(str) {
    return String(str || '')
        .normalize('NFKD')               // bỏ dấu tiếng Việt
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')     // non-alnum -> '-'
        .replace(/^-+|-+$/g, '');
}

// upsert idempotent (chỉ set khi insert lần đầu)
async function upsertOne(Model, filter, toInsert) {
    await Model.updateOne(filter, { $setOnInsert: toInsert }, { upsert: true });
    return Model.findOne(filter).lean();
}

// upsert theo khóa unique (slug/email/sku/combination)
async function main() {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('Missing MONGODB_URI in .env');

    await mongoose.connect(uri);
    console.log('✅ MongoDB connected');

    // ===== 1) Roles =====
    const adminRole = await upsertOne(Role, { name: 'admin' }, {
        name: 'admin',
        description: 'Administrator',
        permission: ['all'],
        status: STATUS.ACTIVE,
    });

    // ===== 2) Accounts (admin) =====
    // LƯU Ý: model của bạn dùng field "usename" (không phải "username"). Giữ nguyên để tránh lệch schema.
    const adminEmail = 'admin@example.com';
    const adminHash = await bcrypt.hash('Admin@123', 10);
    await upsertOne(Account, { email: adminEmail }, {
        fullname: 'System Admin',
        roles: adminRole?._id,
        usename: 'admin',               // theo đúng schema hiện tại
        email: adminEmail,
        password: adminHash,
        status: STATUS.ACTIVE,
    });


    console.log('✅ Seed done (idempotent). Mở Compass để xem dữ liệu.');
}

// ===== RUN =====
try {
    await main();
} catch (err) {
    console.error('❌ Seed error:', err);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}

import 'dotenv/config';
import mongoose from 'mongoose';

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

const MODELS = [
    Account, Assets, Cart, ColorProduct, Customer, Order, OTP, Path,
    Product, ProductItem, ProductAssets, ProductCategory, Review, Role, SizeProduct,
];

async function main() {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('Missing MONGODB_URI in .env');

    mongoose.set('strictQuery', true);
    await mongoose.connect(uri);
    console.log('MongoDB connected');

    for (const M of MODELS) {
        try {
            await M.init();
            await M.syncIndexes();
            console.log(`ready: ${M.modelName} -> ${M.collection.collectionName}`);
        } catch (err) {
            console.error(`fail: ${M.modelName}`, err?.message || err);
        }
    }

    await mongoose.disconnect();
    console.log('Done. Collections & indexes are in place.');
}

main().catch(err => {
    console.error('Fatal:', err);
    process.exit(1);
});

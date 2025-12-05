import http from 'k6/http';
import { check } from 'k6';
import { SharedArray } from 'k6/data';
import { config } from '../config/config.js';

const products = new SharedArray('products', function () {
    return JSON.parse(open('../data/products.json'));
});

export class ProductPage {
    constructor() {
        this.products = products;
    }

    viewProduct(productId) {

        const product = this.products.find(p => String(p.id) === String(productId));
        if (!product) {
            console.error(`Product ${productId} not found`);
            return;
        }

        const productUrl = `${config.baseUrl}${product.name}`;
        const res = http.get(productUrl);
        check(res, { 
            'Product page viewed successfully': (r) => r.status === 200 
        });
        return product.name;
    }

    addToCart(productId) {
        const product = this.products.find(p => String(p.id) === String(productId));
        const productUrl = `${config.baseUrl}${product.name}`;
        const res = http.get(productUrl);

        const tokenInput = res.html().find('input[name=__RequestVerificationToken]');
        if (tokenInput.size() === 0) {
            console.error('Could not find RequestVerificationToken on page');
            return;
        }
        const token = tokenInput.attr('value');

        const payload = {
            EnteredQuantity: product.quantity || 2, 
            __RequestVerificationToken: token,
        };

        const qty = product.quantity || 2;
        const addToCartUrl = `${config.baseUrl}addproducttocart/details/${product.id}/${qty}`;
        const postRes = http.post(addToCartUrl, payload);
        const isSuccess = check(postRes, { 
            'Product added to cart successfully': (r) => r.status === 200,
            'Response has JSON success': (r) => r.json('success') === true 
        });
        
    }
}
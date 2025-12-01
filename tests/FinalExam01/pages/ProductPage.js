import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from '../config/config.js';

export class ProductPage {
    constructor() {
        // We define products with IDs here to match the mock server
        this.products = [
            { id: '1', name: 'adidas-consortium-campus-80s-running-shoes', attr: 'product_attribute_9', val: 21 },
            { id: '2', name: 'nike-tailwind-loose-short-sleeve-running-shirt', attr: 'product_attribute_11', val: 29 },
        ];
    }

    addToCart() {
        // 1. Select Random Product
        const product = this.products[Math.floor(Math.random() * this.products.length)];
        const productUrl = `${BASE_URL}${product.name}`;

        // 2. Get Token from Product Page
        const res = http.get(productUrl);
        const token = res.html().find('input[name=__RequestVerificationToken]').attr('value');

        // 3. Prepare Payload
        const payload = {
            [product.attr]: product.val,
            EnteredQuantity: 1,
            __RequestVerificationToken: token,
        };

        // 4. Send Request (Using ID to fix the 404 error)
        const addToCartUrl = `${BASE_URL}addproducttocart/details/${product.id}/1`;
        const postRes = http.post(addToCartUrl, payload);

        check(postRes, { 'Product added to cart successfully': (r) => r.status === 200 });
    }
}
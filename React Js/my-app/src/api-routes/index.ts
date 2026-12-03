const BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api';
export const API_ENDPOINTS = {
    getUsers: `${BASE_URL}/users`,
    getUserById:  (id:number) => `${BASE_URL}/users/${id}`,
    createUser:  `${BASE_URL}/users`,
    updateUser: (id:number)=> `${BASE_URL}/users/${id}`,
    deleteUser: (id:number|undefined) => `${BASE_URL}/users/${id}`,

    getProducts: `${BASE_URL}/products`,
    getProductById:  (id:number) => `${BASE_URL}/products/${id}`,
    createProduct:  `${BASE_URL}/products`,
    updateProduct: (id:number)=> `${BASE_URL}/products`,
    deleteProduct: (id:number) => `${BASE_URL}/products/${id}`
}

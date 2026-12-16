import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5000/api",
});

export const getProducts = async (data) => 
    {   
        try{

            const response  = await API.get(`/products?rating=${data.rating}&stock=${data.stock}&minPrice=${data.minPrice}`)
            if(response.status === 200){
                return response.data;
            }
            if(response.status === 400 || response.status === 404){
                return response;
            }
        }catch(error){
            console.log("error", error);
        }
    };
export const getProductbyCat = async (category) => {
    try{
        const response = await API.get(`/products/category?category=${category}`);
        if(response.status === 200){
            return response.data;
        }
        if(response.status === 400 || response.status === 404){
            return response;
        }
    }catch(error){
        console.log("error:", error);
    }
};

export const getProductbyName = async (name)=> {
    try{

        const response = await API.get(`/products/name?name=${name}`);
        if(response.status === 200){
            return response.data;
        }
        if(response.status === 400 || response.status === 404){
            return response.data;
        }
    }catch(error){
        console.log("errror", error)
        return error;
    }

}; 
export const markWished = async (id)=> {
    try{
        const response = await API.patch(`/products/wished/${id}`);
        if(response.status === 200){
            return response;
        }
        if(response.status === 400 || response.status === 404){
            return response;
        }
        // return response;
    }catch(error){
        console.log("error>>>", error);
    }
};   
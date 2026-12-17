import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { callGraphQL } from "../api";

export default function ItemDetail() {
    const [searchParams] = useSearchParams();
    const id = searchParams.get("id");
    const [itemName, setItemName] = useState('');
    const [itemDescription, setItemDescription] = useState('');
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await callGraphQL(`
              query($id: ID!) {
                product(id: $id) {
                  id
                  name
                  image
                  description
                }
              }`,
                    { id }
                );
                setItemName(data.product?.name || "");
                setItemDescription(data.product?.description || "");
            } catch (err) {
                if (err.message === 'Failed to fetch') {
                    console.log(err);
                } else {
                    alert(err.message);
                }
            }
        };

        fetchProducts();
      }, []);

    return (
        <>
            <h1>{itemName}</h1>
            <p>{itemDescription}</p>
        </>
    );
}
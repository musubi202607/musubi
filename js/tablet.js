//==================================================
// タブレット注文
//==================================================

let currentReservation = null;

let bbqCart = [];

const RESERVATION_KEY = "bbqCurrentReservation";

let products = [];


//==================================================
// 初期処理
//==================================================

document.addEventListener(

    "DOMContentLoaded",

    async()=>{

        try{

            const reservationNo =

                localStorage.getItem(
                    RESERVATION_KEY
                );

            if(!reservationNo){

                alert("受付中のお客様が選択されていません");

                location.href = "tablet.html";

                return;

            }

            await loadReservation(
                reservationNo
            );

            await loadProducts();

            renderProducts();

            renderCart();

        }catch(error){

            console.error(error);

            alert("初期化に失敗しました");

        }

    }

);


//==================================================
// 予約取得
//==================================================

async function loadReservation(
    reservationNo
){

    const response =

        await fetch(

            API_URL +

            "/api/bbq/detail?reservationNo=" +

            encodeURIComponent(
                reservationNo
            )

        );

    const data =
        await response.json();

    if(!data){

        throw new Error(
            "予約が見つかりません"
        );

    }

    currentReservation = data;

}
//==================================================
// 商品取得
//==================================================

async function loadProducts(){

    try{

        const response =
            await fetch(
                API_URL + "/api/products"
            );

        const data =
            await response.json();

        products =

            data

            .filter(product=>{

                return(

                    product.status==="販売中"

                    &&

                    product.tablet==="○"

                    &&

                    (

                        product.type==="bbq_option"

                        ||

                        product.type==="drink"

                    )

                );

            })

            .sort(

                (a,b)=>

                Number(a.sort||9999)

                -

                Number(b.sort||9999)

            );

    }catch(error){

        console.error(error);

        alert("商品取得に失敗しました");

    }

}


//==================================================
// 商品表示
//==================================================

function renderProducts(){

    const optionGrid =

        document.getElementById(
            "optionGrid"
        );

    const drinkGrid =

        document.getElementById(
            "drinkGrid"
        );

    optionGrid.innerHTML = "";

    drinkGrid.innerHTML = "";

    products.forEach(product=>{

        const card =

        `
        <div class="product-card">

            <div class="product-content">

                <h3>

                    ${product.name}

                </h3>

                <div class="price">

                    ¥${Number(product.price).toLocaleString()}

                </div>

                <div class="qty-area">

                    <button

                        class="qty-btn"

                        onclick="changeQty('${product.id}',-1)"

                    >

                        −

                    </button>

                    <span

                        id="qty-${product.id}"

                        class="qty-value qty-zero"

                    >

                        0

                    </span>

                    <button

                        class="qty-btn"

                        onclick="changeQty('${product.id}',1)"

                    >

                        ＋

                    </button>

                </div>

            </div>

        </div>
        `;

        if(

            product.type==="bbq_option"

        ){

            optionGrid.innerHTML += card;

        }

        else{

            drinkGrid.innerHTML += card;

        }

    });

}

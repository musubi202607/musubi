//==================================================
// タブレット 店舗注文
//==================================================


let onigiriCart = [];

let onigiriProducts = [];


//==================================================
// 初期処理
//==================================================


document.addEventListener(

    "DOMContentLoaded",

    async()=>{


        await loadOnigiriProducts();


        renderOnigiriProducts();


        renderCart();


    }

);



//==================================================
// 商品取得
//==================================================

async function loadOnigiriProducts(){


    try{


        const response =

            await fetch(

                API_URL +

                "/api/products"

            );


        const data =

            await response.json();



        const list =

    Array.isArray(data)

    ? data

    : (

        data.products ||

        []

    );



        onigiriProducts =


            list.filter(

                product=>{


                    return(


                        product.status === "販売中"


                        &&


                        product.staff === "○"


                        &&


                        (

                            product.type === "onigiri"

                            ||

                            product.type === "drink"

                        )


                    );


                }

            )

            .sort(

                (a,b)=>

                Number(a.sort_order || 9999)

                -

                Number(b.sort_order || 9999)

            );



    }catch(error){


        console.error(error);


        alert(

            "商品取得に失敗しました"

        );


    }


}



//==================================================
// 商品表示
//==================================================

function renderOnigiriProducts(){


    const onigiriGrid =

        document.getElementById(

            "onigiriGrid"

        );


    const drinkGrid =

        document.getElementById(

            "drinkGrid"

        );



    if(!onigiriGrid){

        return;

    }



    onigiriGrid.innerHTML = "";

    drinkGrid.innerHTML = "";



    onigiriProducts.forEach(product=>{


        const qty =

            getCartQty(

                product.id

            );



        const html =


        `

        <div class="product-card">


            <div class="product-content">


                <h3>

                    ${product.name}

                </h3>



                <div class="price">

                    ¥${

                    Number(product.price)

                    .toLocaleString()

                    }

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

                        class="qty-value ${qty===0 ? "qty-zero":""}"

                    >

                        ${qty}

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

            product.type === "drink"

        ){


            drinkGrid.innerHTML += html;


        }else{


            onigiriGrid.innerHTML += html;


        }


    });


}
//==================================================
// 数量変更
//==================================================

function changeQty(

    productId,

    change

){


    const product =

        onigiriProducts.find(

            item =>

            item.id === productId

        );



    if(!product){

        return;

    }



    const index =

        onigiriCart.findIndex(

            item =>

            item.id === productId

        );



    if(index === -1){


        if(change <= 0){

            return;

        }



        onigiriCart.push({

            id:

                product.id,


            name:

                product.name,


            price:

                Number(product.price),


            qty:

                change


        });



    }else{


        onigiriCart[index].qty += change;



        if(

            onigiriCart[index].qty <= 0

        ){


            onigiriCart.splice(

                index,

                1

            );


        }


    }



    updateProductQty(

        productId

    );


    renderCart();


}



//==================================================
// 商品数量表示更新
//==================================================

function updateProductQty(

    productId

){


    const target =

        document.getElementById(

            "qty-" + productId

        );



    if(!target){

        return;

    }



    const qty =

        getCartQty(

            productId

        );



    target.textContent = qty;



    if(qty === 0){


        target.classList.add(

            "qty-zero"

        );


    }else{


        target.classList.remove(

            "qty-zero"

        );


    }


}



//==================================================
// カート数量取得
//==================================================

function getCartQty(

    productId

){


    const item =

        onigiriCart.find(

            item =>

            item.id === productId

        );



    return item

        ? item.qty

        : 0;


}



//==================================================
// カート表示
//==================================================

function renderCart(){


    const cartArea =

        document.getElementById(

            "cartArea"

        );


    const cartSummary =

        document.getElementById(

            "cartSummary"

        );


    const cartTotal =

        document.getElementById(

            "cartTotal"

        );



    if(!cartArea){

        return;

    }



    if(

        onigiriCart.length === 0

    ){


        cartArea.innerHTML =


        `

        <div class="empty-cart">

            商品が選択されていません

        </div>

        `;


    }else{


        cartArea.innerHTML = "";



        onigiriCart.forEach(item=>{


            cartArea.innerHTML +=


            `

            <div class="cart-item">


                ${item.name}

                ×

                ${item.qty}


                ¥

                ${(item.price * item.qty)

                .toLocaleString()}


            </div>

            `;


        });


    }



    const count =


        onigiriCart.reduce(

            (sum,item)=>

            sum +

            item.qty,

            0

        );



    const total =


        onigiriCart.reduce(

            (sum,item)=>

            sum +

            (

                item.price *

                item.qty

            ),

            0

        );



    if(cartSummary){


        cartSummary.textContent =


            "カート "

            +

            count

            +

            "点 ／ ¥"

            +

            total.toLocaleString();


    }



    if(cartTotal){


        cartTotal.textContent =


            "合計 ¥"

            +

            total.toLocaleString();


    }


}



//==================================================
// カートクリア
//==================================================

function clearCart(){


    if(

        !confirm(

            "注文内容を消去しますか？"

        )

    ){

        return;

    }



    onigiriCart = [];



    renderOnigiriProducts();


    renderCart();


}
//==================================================
// 店舗注文送信
//==================================================

async function sendOnigiriOrder(){


    if(

        onigiriCart.length === 0

    ){


        alert(

            "商品を選択してください"

        );


        return;


    }



    const total =


        onigiriCart.reduce(

            (sum,item)=>

            sum +

            (

                item.price *

                item.qty

            ),

            0

        );



    const orderData = {


        items:


            onigiriCart.map(item=>({


                productId:

                    item.id,


                name:

                    item.name,


                price:

                    item.price,


                quantity:

                    item.qty,


                amount:

                    item.price *

                    item.qty


            })),


        total:


            total



    };



    try{


        const response =

            await fetch(

                API_URL +

                "/api/staff-order",

                {


                    method:"POST",


                    headers:{


                        "Content-Type":

                            "application/json"


                    },


                    body:

                        JSON.stringify(

                            orderData

                        )


                }

            );



        const result =

            await response.json();



        if(

            !result.success

        ){


            throw new Error(

                result.message ||

                "注文登録失敗"

            );


        }



        alert(

            "注文を登録しました"

        );



        onigiriCart = [];



        renderOnigiriProducts();


        renderCart();



    }catch(error){


        console.error(error);



        alert(

            "注文登録に失敗しました"

        );


    }


}

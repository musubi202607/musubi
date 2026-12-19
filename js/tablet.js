//==================================================
// タブレット BBQ追加注文
//==================================================


let currentReservation = null;

let reservationCache = [];

let products = [];

let bbqCart = [];

const RESERVATION_KEY =
    "bbqCurrentReservation";


//==================================================
// タブレット通知
//==================================================

let lastNotificationOrderNo = "";


//==================================================
// 初期処理
//==================================================


document.addEventListener(

    "DOMContentLoaded",

    async()=>{


        await loadReservations();


        await loadProducts();


        renderProducts();


        renderCart();


        startNotificationMonitor();


    }

);


//==================================================
// 通知監視開始
//==================================================

function startNotificationMonitor(){


    checkTabletNotification();


    setInterval(

        ()=>{

            checkTabletNotification();

        },

        10000

    );


}


//==================================================
// 通知確認
//==================================================

async function checkTabletNotification(){


    try{


        const response =

            await fetch(

                API_URL +

                "/api/tablet-notifications?last="

                +

                encodeURIComponent(

                    lastNotificationOrderNo

                )

            );


        const data =

            await response.json();



        if(

            !data.success ||

            !data.notifications ||

            data.notifications.length === 0

        ){

            return;

        }



        data.notifications.forEach(

            item=>{


                showTabletNotification(item);


                lastNotificationOrderNo =

                    item.orderNo;


            }

        );



    }catch(e){


        console.error(

            "通知取得エラー",

            e

        );


    }


}


function showTabletNotification(item){


    const box =
        document.getElementById(
            "tabletNotification"
        );


    const text =
        document.getElementById(
            "tabletNotificationText"
        );


    if(!box || !text){

        return;

    }


    text.innerHTML =

        "🔔 新しい注文<br><br>"

        +

        "注文番号："

        +

        item.orderNo

        +

        "<br>"

        +

        item.product

        +

        " × "

        +

        item.qty;



    box.style.display =
        "block";


    // 音（後で追加可能）


}

function closeTabletNotification(){


    const box =
        document.getElementById(
            "tabletNotification"
        );


    if(box){

        box.style.display =
            "none";

    }

}

//==================================================
// 予約一覧取得
//==================================================


async function loadReservations(){


    try{


        const response =

            await fetch(

                API_URL +

                "/api/reservations/today"

            );


        const data =

            await response.json();



        reservationCache =

            Array.isArray(data)

            ? data

            : [];



        renderReservationList();



    }catch(e){


        console.error(e);


        alert(

            "予約取得エラー"

        );


    }


}



//==================================================
// 予約一覧表示
//==================================================


function renderReservationList(){


    const target =

        document.getElementById(

            "reservationList"

        );



    if(!target)return;



    target.innerHTML = "";



    if(!reservationCache.length){


        target.innerHTML =


        `

        <div class="reservation-card">

            本日の予約はありません

        </div>

        `;


        return;


    }



    reservationCache.forEach(item=>{


        if(item.paid==="済")return;



        const selected =


            currentReservation &&

            currentReservation.reservationNo ===

            item.reservationNo;



        target.innerHTML +=


        `

        <div class="reservation-card

        ${selected ? "selected" : ""}

        ">


            <h3>

                ${item.customerName} 様

            </h3>


            <p>

                ${item.people}名

            </p>


            <p>

                ${item.plan}

            </p>



            <button

            onclick="selectReservation('${item.reservationNo}')"

            >

            ${selected ? "選択中" : "選択"}

            </button>



        </div>

        `;


    });


}



//==================================================
// 予約選択
//==================================================


function selectReservation(

    reservationNo

){


    const reservation =

        reservationCache.find(

            item =>

            item.reservationNo === reservationNo

        );



    if(!reservation){


        alert(

            "予約が見つかりません"

        );


        return;


    }



    currentReservation =

        reservation;



    localStorage.setItem(

        RESERVATION_KEY,

        reservationNo

    );



    renderReservationList();



}



//==================================================
// 商品取得
//==================================================


async function loadProducts(){


    try{


        const response =

            await fetch(

                API_URL +

                "/api/products"

            );


        const data =

            await response.json();



        const list =

            data.products ||

            [];



        products =


            list.filter(

                product=>{


                    return(


                        product.status === "販売中"


                        &&


                        product.kitchenCar !== "○"


                        &&


                        (

                            product.type === "bbq"

                            ||

                            product.type === "drink"

                            ||

                            product.type === "bbq_option"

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



    }catch(e){


        console.error(e);


        alert(

            "商品取得エラー"

        );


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



    if(!optionGrid)return;



    optionGrid.innerHTML = "";

    drinkGrid.innerHTML = "";



    products.forEach(product=>{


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

                    class="qty-value

                    ${qty===0 ? "qty-zero":""}"

                    id="qty-${product.id}"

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


            optionGrid.innerHTML += html;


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

        products.find(

            item =>

            item.id === productId

        );



    if(!product){

        return;

    }



    const index =

        bbqCart.findIndex(

            item =>

            item.id === productId

        );



    if(index === -1){


        if(change <= 0){

            return;

        }



        bbqCart.push({

            id: product.id,

            name: product.name,

            price: Number(product.price),

            qty: change

        });



    }else{


        bbqCart[index].qty += change;



        if(

            bbqCart[index].qty <= 0

        ){

            bbqCart.splice(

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

        bbqCart.find(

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

        bbqCart.length === 0

    ){


        cartArea.innerHTML =


        `

        <div class="empty-cart">

            商品が選択されていません

        </div>

        `;


    }else{


        cartArea.innerHTML = "";



        bbqCart.forEach(item=>{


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


        bbqCart.reduce(

            (sum,item)=>

            sum + item.qty,

            0

        );



    const total =


        bbqCart.reduce(

            (sum,item)=>

            sum +

            (item.price * item.qty),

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



    bbqCart = [];



    renderProducts();


    renderCart();


}



//==================================================
// BBQ追加注文送信
//==================================================

async function sendBbqOptionOrder(){


    if(!currentReservation){


        alert(

            "予約を選択してください"

        );


        return;


    }



    if(

        bbqCart.length === 0

    ){


        alert(

            "商品を選択してください"

        );


        return;


    }



    const total =


        bbqCart.reduce(

            (sum,item)=>

            sum +

            (item.price * item.qty),

            0

        );



    const orderData = {


        reservationNo:

            currentReservation.reservationNo,


        customerName:

            currentReservation.customerName,


        items:

            bbqCart.map(item=>({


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

                "/api/bbq/addOrder",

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

            "追加注文を登録しました"

        );



        bbqCart = [];



        renderProducts();


        renderCart();



    }catch(e){


        console.error(e);



        alert(

            "追加注文登録に失敗しました"

        );


    }


}

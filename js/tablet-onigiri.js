//==================================================
// タブレット店舗注文
// tablet-onigiri.js
//==================================================


//==================================================
// 商品データ
//==================================================

let onigiriProducts = [];


//==================================================
// カート
//==================================================

let onigiriCart = [];


//==================================================
// 二重送信防止
//==================================================

let isSubmitting = false;



//==================================================
// 初期化
//==================================================

window.onload = async ()=>{


    await loadOnigiriProducts();


};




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



        onigiriProducts =

            data

            .filter(

                item =>


                    item.id &&


                    item.status === "販売中"


                    &&


                    item.staff === "○"


                    &&


                    (

                        item.type === "onigiri"


                        ||


                        item.type === "drink"


                    )


            )


            .sort(

                (a,b)=>

                    Number(a.sort || 9999)

                    -

                    Number(b.sort || 9999)

            );



        renderProducts();


        updateTotal();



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

function renderProducts(){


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




    const onigiri =

        onigiriProducts.filter(

            item =>

                item.type === "onigiri"

        );



    const drinks =

        onigiriProducts.filter(

            item =>

                item.type === "drink"

        );





    onigiri.forEach(item=>{


        onigiriGrid.innerHTML +=

            createProductCard(item);



    });




    drinks.forEach(item=>{


        drinkGrid.innerHTML +=

            createProductCard(item);



    });


}




//==================================================
// 商品カード作成
//==================================================

function createProductCard(item){


    const qty =

        getCartQty(

            item.id

        );



    return `


<div

 class="product-card"

 id="card_${item.id}"

>


<div class="product-content">


<h3>

${item.name}

</h3>


<div class="price">

${Number(item.price).toLocaleString()}円

</div>


<div class="qty-area">


<button

class="qty-btn"

onclick="changeQty(${item.id},-1)"

>

−

</button>



<div

class="qty-value ${qty===0 ? "qty-zero":""}"

id="qty_${item.id}"

>

${qty}

</div>



<button

class="qty-btn"

onclick="changeQty(${item.id},1)"

>

＋

</button>


</div>


</div>


</div>


`;

}
//==================================================
// 数量変更
//==================================================

function changeQty(

    id,

    diff

){


    let item =

        onigiriCart.find(

            x =>

            x.id === id

        );



    if(!item){


        if(diff < 0){

            return;

        }



        const product =

            onigiriProducts.find(

                x =>

                x.id === id

            );



        if(!product){

            return;

        }



        item = {


            id:

                product.id,


            name:

                product.name,


            price:

                Number(product.price),


            qty:

                0


        };



        onigiriCart.push(item);


    }



    item.qty += diff;



    if(item.qty < 0){


        item.qty = 0;


    }



    onigiriCart =

        onigiriCart.filter(

            x =>

            x.qty > 0

        );



    updateQtyDisplay(id);


    updateTotal();


}




//==================================================
// 数量表示更新
//==================================================

function updateQtyDisplay(

    id

){


    const item =

        onigiriCart.find(

            x =>

            x.id === id

        );



    const qty =

        item

        ? item.qty

        : 0;



    const qtyElement =

        document.getElementById(

            "qty_" + id

        );



    if(qtyElement){


        qtyElement.textContent =

            qty;



        if(qty === 0){


            qtyElement.classList.add(

                "qty-zero"

            );


        }else{


            qtyElement.classList.remove(

                "qty-zero"

            );


        }


    }


}




//==================================================
// カート数量取得
//==================================================

function getCartQty(

    id

){


    const item =

        onigiriCart.find(

            x =>

            x.id === id

        );



    return item

        ? item.qty

        : 0;


}




//==================================================
// 合計更新
//==================================================

function updateTotal(){


    let total = 0;


    let count = 0;



    onigiriCart.forEach(item=>{


        total +=

            item.price *

            item.qty;



        count +=

            item.qty;


    });



    const totalElement =

        document.getElementById(

            "cartTotal"

        );



    const summaryElement =

        document.getElementById(

            "cartSummary"

        );



    if(totalElement){


        totalElement.textContent =


            "合計 ¥" +

            total.toLocaleString();


    }



    if(summaryElement){


        summaryElement.textContent =


            "カート " +

            count +

            "点 ／ ¥" +

            total.toLocaleString();


    }



    renderCart();


}




//==================================================
// カート表示
//==================================================

function renderCart(){


    const area =

        document.getElementById(

            "cartArea"

        );



    if(!area){

        return;

    }



    if(onigiriCart.length === 0){


        area.innerHTML =

        `

        <div>

            商品が選択されていません

        </div>

        `;


        return;


    }



    let html = "";



    onigiriCart.forEach(item=>{


        html +=


        `

        <div class="cart-item">


            ${item.name}


            ×


            ${item.qty}


           　

            ¥${

                (

                    item.price *

                    item.qty

                )

                .toLocaleString()

            }


        </div>

        `;


    });



    area.innerHTML = html;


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



    renderProducts();


    updateTotal();


}
//==================================================
// 店舗注文送信
//==================================================

async function sendOnigiriOrder(){


    if(isSubmitting){


        console.log(

            "注文処理中"

        );


        return;


    }



    if(

        onigiriCart.length === 0

    ){


        alert(

            "商品を選択してください"

        );


        return;


    }



    const items =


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


        }));





    const body = {


        idempotencyKey:


            crypto.randomUUID(),



        items:


            items


    };



    isSubmitting = true;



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

                            body

                        )


                }

            );



        const result =

            await response.json();



        if(

            result.duplicate

        ){


            alert(

                "同じ注文が送信されています"

            );


            return;


        }





        if(

            result.success

        ){



            alert(

                "注文を登録しました\n注文番号：" +

                result.orderNo

            );



            resetTabletOrder();



        }else{


            alert(

                result.message ||

                "注文登録失敗"

            );


        }



    }catch(error){


        console.error(error);



        alert(

            "通信エラー"

        );



    }finally{


        isSubmitting = false;


    }


}




//==================================================
// 注文後リセット
//==================================================

function resetTabletOrder(){


    onigiriCart = [];



    renderProducts();



    updateTotal();


}

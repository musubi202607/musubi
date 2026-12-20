//==================================================
// タブレット通知
// tablet-notification.js
//==================================================


//==================================================
// 最後に通知した注文番号
//==================================================

let lastNotificationOrderNo = "";


//==================================================
// 初回設定
//==================================================

async function initializeNotification(){

    try{

        const response =

            await fetch(

                API_URL +

                "/api/notify/latest"

            );

        const data =

            await response.json();

        if(

            data.success &&

            data.orderNo

        ){

            lastNotificationOrderNo =

                data.orderNo;

        }

    }catch(error){

        console.error(

            "初期化エラー",

            error

        );

    }

}


//==================================================
// 初期化
//==================================================

document.addEventListener(

    "DOMContentLoaded",

    async()=>{

        await initializeNotification();

        setInterval(

            checkTabletNotification,

            10000

        );

    }

);


//==================================================
// 通知確認
//==================================================

async function checkTabletNotification(){

    try{

        const response =

            await fetch(

                API_URL +

                "/api/tablet-notifications?last=" +

                encodeURIComponent(

                    lastNotificationOrderNo

                )

            );

        const data =

            await response.json();

        if(

            !data.success ||

            !Array.isArray(

                data.notifications

            ) ||

            data.notifications.length === 0

        ){

            return;

        }

        data.notifications.forEach(item=>{

            showTabletNotification(item);

            lastNotificationOrderNo =

                item.orderNo;

        });

    }catch(error){

        console.error(

            "通知取得エラー",

            error

        );

    }

}


//==================================================
// 通知表示
//==================================================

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

        "🔔 新しい注文<br><br>" +

        "注文番号：" +

        item.orderNo +

        "<br><br>" +

        item.product +

        " × " +

        item.qty;

    box.style.display =

        "block";

}


//==================================================
// 通知を閉じる
//==================================================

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

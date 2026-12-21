//==================================================
// タブレット通知
// tablet-notification.js
//==================================================


//==================================================
// 最後に通知した注文番号
//==================================================

let lastNotificationOrderNo =

    localStorage.getItem(

        "lastNotificationOrderNo"

    ) || "";



//==================================================
// 監視タイマー
//==================================================

let notificationTimer = null;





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



        if(!response.ok){

            throw new Error(

                "latest取得失敗"

            );

        }



        const data =

            await response.json();




        if(

            data.success &&

            data.latest &&

            data.latest.orderNo

        ){



            // 保存済み番号がない時だけ設定

            if(

                !lastNotificationOrderNo

            ){


                lastNotificationOrderNo =

                    data.latest.orderNo;



                localStorage.setItem(

                    "lastNotificationOrderNo",

                    lastNotificationOrderNo

                );


            }



            console.log(

                "通知基準番号",

                lastNotificationOrderNo

            );



            return true;


        }



        console.error(

            "最新注文番号取得失敗"

        );


        return false;



    }catch(error){


        console.error(

            "初期化エラー",

            error

        );


        return false;


    }

}






//==================================================
// 初期化
//==================================================

document.addEventListener(

    "DOMContentLoaded",

    async()=>{


        // 起動直後は待機

        await new Promise(

            resolve =>

                setTimeout(

                    resolve,

                    5000

                )

        );



        const initialized =

            await initializeNotification();




        if(

            !initialized ||

            !lastNotificationOrderNo

        ){


            console.error(

                "通知監視開始不可"

            );


            return;


        }




        // 二重監視防止

        if(notificationTimer){

            return;

        }




        notificationTimer =

            setInterval(

                checkTabletNotification,

                10000

            );



        console.log(

            "通知監視開始"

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


            lastNotificationOrderNo =

                item.orderNo;



            localStorage.setItem(

                "lastNotificationOrderNo",

                lastNotificationOrderNo

            );



            showTabletNotification(item);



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



    if(

        !box ||

        !text

    ){

        return;

    }




    let itemsHtml = "";



    item.items.forEach(product=>{


        itemsHtml +=


            "・" +

            product.name +

            " × " +

            product.qty +

            "<br>";



    });





    text.innerHTML =


        "🔔 新しい注文<br><br>" +



        "<b>受付日時</b><br>" +

        item.datetime +



        "<br><br>" +



        "<b>注文番号</b><br>" +

        item.orderNo +



        "<br><br>" +



        "<b>注文内容</b><br>" +

        itemsHtml;





    box.style.display =

        "block";





    playNotificationSound();



    speakNotification(item);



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








//==================================================
// 通知音
//==================================================

function playNotificationSound(){



    const enabled =


        localStorage.getItem(

            "notificationSoundEnabled"

        ) !== "false";




    if(!enabled){

        return;

    }




    try{


        const audioContext =

            new (

                window.AudioContext ||

                window.webkitAudioContext

            )();



        const oscillator =

            audioContext.createOscillator();



        const gain =

            audioContext.createGain();



        oscillator.connect(gain);



        gain.connect(

            audioContext.destination

        );



        oscillator.type =

            "sine";



        oscillator.frequency.value =

            880;



        gain.gain.value =

            0.2;



        audioContext.resume();



        oscillator.start();



        setTimeout(()=>{


            oscillator.stop();


            audioContext.close();



        },300);



    }catch(e){


        console.error(

            "通知音エラー",

            e

        );


    }

}








//==================================================
// 音声読み上げ
//==================================================

function speakNotification(item){



    const enabled =


        localStorage.getItem(

            "notificationVoiceEnabled"

        ) === "true";




    if(!enabled){

        return;

    }




    const speech =


        new SpeechSynthesisUtterance(

            "新しい注文が入りました"

        );




    speech.lang =

        "ja-JP";



    speech.rate =

        1.0;



    speech.pitch =

        1.0;



    speech.volume =

        1.0;




    speechSynthesis.speak(

        speech

    );


}

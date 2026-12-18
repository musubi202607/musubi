//==================================================
// 戻る先制御
//==================================================


document.addEventListener(

    "DOMContentLoaded",

    ()=>{


        const button =

            document.getElementById(

                "backHome"

            );



        if(!button){

            return;

        }



        const params =

            new URLSearchParams(

                location.search

            );



        const from =

            params.get(

                "from"

            );



        let url =

            "tablet.html";



        if(from === "staff"){


            url =

                "staff.html";


        }



        if(from === "admin"){


            url =

                "admin.html";


        }



        if(from === "tablet"){


            url =

                "tablet.html";


        }



        button.href = url;


    }

);

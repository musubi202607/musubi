//==================================================
// MUSUBI Tablet Service Worker
//==================================================


const CACHE_NAME =
    "musubi-tablet-v1";



const CACHE_FILES = [

    "tablet.html",

    "tablet-manifest.json",

    "css/tabletstyle.css",

    "js/tablet.js"

];



//==================================================
// install
//==================================================

self.addEventListener(

    "install",

    event=>{


        event.waitUntil(

            caches.open(

                CACHE_NAME

            )

            .then(

                cache=>{


                    return cache.addAll(

                        CACHE_FILES

                    );


                }

            )

        );


    }

);



//==================================================
// activate
//==================================================

self.addEventListener(

    "activate",

    event=>{


        event.waitUntil(

            self.clients.claim()

        );


    }

);



//==================================================
// fetch
//==================================================

self.addEventListener(

    "fetch",

    event=>{


        event.respondWith(

            fetch(

                event.request

            )

            .catch(

                ()=>{

                    return caches.match(

                        event.request

                    );

                }

            )

        );


    }

);

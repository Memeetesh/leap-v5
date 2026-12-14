/* one address for everyone: old workers.dev links and www. go to leapv5.online */
if(/\.workers\.dev$|^www\./.test(location.hostname))location.replace('https://leapv5.online'+location.pathname+location.search+location.hash);

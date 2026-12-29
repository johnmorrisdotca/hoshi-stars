const target = new URL("constellation-3d.html", location.href);
target.search = location.search;
target.searchParams.set("mode", "distance");
target.hash = location.hash === "#ly-heading" ? "#sp-heading" : location.hash;
location.replace(target.href);

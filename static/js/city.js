let buildings = document.querySelectorAll(".image-building-card");

for (let i = 0; i < buildings.length; i++) {
    buildings[i].addEventListener("mouseenter", function () {
        this.style.zIndex = "10";
    });

    buildings[i].addEventListener("mouseleave", function () {
        this.style.zIndex = "3";
    });
}

/*
    Removes black background only when it is connected to image edges.
    This keeps dark details inside the object, but removes the ugly black rectangle.
*/
function removeEdgeBlackBackground(imageElement) {
    let image = new Image();
    image.crossOrigin = "anonymous";
    image.src = imageElement.src;

    image.onload = function () {
        let canvas = document.createElement("canvas");
        let ctx = canvas.getContext("2d");

        canvas.width = image.width;
        canvas.height = image.height;

        ctx.drawImage(image, 0, 0);

        let imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        let data = imageData.data;

        let width = canvas.width;
        let height = canvas.height;
        let visited = new Uint8Array(width * height);
        let stack = [];

        function indexOf(x, y) {
            return y * width + x;
        }

        function pixelOffset(x, y) {
            return (y * width + x) * 4;
        }

        function isDarkPixel(x, y) {
            let offset = pixelOffset(x, y);

            let red = data[offset];
            let green = data[offset + 1];
            let blue = data[offset + 2];
            let alpha = data[offset + 3];

            return alpha > 0 && red < 65 && green < 65 && blue < 65;
        }

        function addIfDark(x, y) {
            if (x < 0 || x >= width || y < 0 || y >= height) {
                return;
            }

            let index = indexOf(x, y);

            if (visited[index]) {
                return;
            }

            if (isDarkPixel(x, y)) {
                visited[index] = 1;
                stack.push({ x: x, y: y });
            }
        }

        for (let x = 0; x < width; x++) {
            addIfDark(x, 0);
            addIfDark(x, height - 1);
        }

        for (let y = 0; y < height; y++) {
            addIfDark(0, y);
            addIfDark(width - 1, y);
        }

        while (stack.length > 0) {
            let current = stack.pop();
            let x = current.x;
            let y = current.y;

            let offset = pixelOffset(x, y);
            data[offset + 3] = 0;

            addIfDark(x + 1, y);
            addIfDark(x - 1, y);
            addIfDark(x, y + 1);
            addIfDark(x, y - 1);
        }

        ctx.putImageData(imageData, 0, 0);

        imageElement.src = canvas.toDataURL("image/png");
    };
}

let imagesToClean = document.querySelectorAll(
    ".image-building-card img, .lego-truck, .clean-black-bg"
);

for (let i = 0; i < imagesToClean.length; i++) {
    removeEdgeBlackBackground(imagesToClean[i]);
}
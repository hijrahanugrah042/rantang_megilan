document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------
    // 1. VARIABEL GLOBAL & STATE APLIKASI
    // ----------------------------------------------------
    let cart = JSON.parse(localStorage.getItem('rantang_cart')) || []; // Ambil dari Local Storage
    const cartCount = document.getElementById('cart-count');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total');
    const emptyCartMessage = document.getElementById('empty-cart-message');
    const checkoutBtn = document.getElementById('checkout-btn');

    // Modal elements
    const registerModal = document.getElementById('register-modal');
    const cartModal = document.getElementById('cart-modal');
    const checkoutModal = document.getElementById('checkout-modal');

    // ----------------------------------------------------
    // 2. FUNGSI UTILITY (UMUM)
    // ----------------------------------------------------
    
    /** Mengupdate tampilan jumlah item di tombol keranjang. */
    const updateCartCount = () => {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
        checkoutBtn.disabled = totalItems === 0;
    };

    /** Menyimpan data keranjang ke Local Storage. */
    const saveCart = () => {
        localStorage.setItem('rantang_cart', JSON.stringify(cart));
        updateCartCount();
    };

    /** Format angka menjadi format Rupiah. */
    const formatRupiah = (number) => {
        return number.toLocaleString('id-ID');
    };

    // ----------------------------------------------------
    // 3. LOGIKA KERANJANG (CART LOGIC)
    // ----------------------------------------------------

    /** Menambahkan/Mengupdate item di keranjang. */
    const addItemToCart = (productId, name, price) => {
        const existingItem = cart.find(item => item.id === productId);

        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({ id: productId, name, price, quantity: 1 });
        }
        
        saveCart();
        renderCart();
        alert(`${name} ditambahkan ke keranjang!`);
    };

    /** Mengupdate kuantitas item di keranjang. */
    const updateItemQuantity = (productId, change) => {
        const itemIndex = cart.findIndex(item => item.id === productId);
        
        if (itemIndex > -1) {
            cart[itemIndex].quantity += change;
            
            if (cart[itemIndex].quantity <= 0) {
                // Hapus item jika kuantitasnya 0 atau kurang
                cart.splice(itemIndex, 1);
            }
        }
        
        saveCart();
        renderCart();
    };

    /** Menghitung total belanja. */
    const calculateTotal = () => {
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    };

    /** Menggambar ulang isi keranjang di modal. */
    const renderCart = () => {
        cartItemsContainer.innerHTML = '';
        const total = calculateTotal();

        if (cart.length === 0) {
            emptyCartMessage.style.display = 'block';
        } else {
            emptyCartMessage.style.display = 'none';
            cart.forEach(item => {
                const itemElement = document.createElement('div');
                itemElement.classList.add('cart-item');
                
                const itemSubtotal = item.price * item.quantity;

                itemElement.innerHTML = `
                    <div class="item-info">
                        <strong>${item.name}</strong>
                        <p>Rp ${formatRupiah(item.price)} x ${item.quantity} = **Rp ${formatRupiah(itemSubtotal)}**</p>
                    </div>
                    <div class="quantity-controls">
                        <button class="decrease-qty" data-id="${item.id}">-</button>
                        <span>${item.quantity}</span>
                        <button class="increase-qty" data-id="${item.id}">+</button>
                    </div>
                `;
                
                cartItemsContainer.appendChild(itemElement);
            });
        }
        
        cartTotalElement.textContent = formatRupiah(total);
        document.getElementById('checkout-total').textContent = formatRupiah(total);
    };

    // ----------------------------------------------------
    // 4. EVENT LISTENERS
    // ----------------------------------------------------

    // 4.1. Tambahkan produk ke keranjang
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', (event) => {
            const productCard = event.target.closest('.product-card');
            const productId = productCard.dataset.id;
            const name = productCard.querySelector('h3').textContent;
            const price = parseInt(productCard.dataset.price);

            addItemToCart(productId, name, price);
        });
    });

    // 4.2. Kontrol kuantitas di modal keranjang (menggunakan event delegation)
    cartModal.addEventListener('click', (event) => {
        if (event.target.classList.contains('increase-qty')) {
            const productId = event.target.dataset.id;
            updateItemQuantity(productId, 1);
        } else if (event.target.classList.contains('decrease-qty')) {
            const productId = event.target.dataset.id;
            updateItemQuantity(productId, -1);
        }
    });

    // 4.3. Buka/Tutup Modal
    const openModal = (modalElement) => {
        modalElement.style.display = 'block';
    };

    const closeModal = (modalElement) => {
        modalElement.style.display = 'none';
    };

    // Buka Modal Pendaftaran UMKM
    document.getElementById('btn-open-register').addEventListener('click', () => {
        openModal(registerModal);
    });

    // Buka Modal Keranjang
    document.getElementById('btn-open-cart').addEventListener('click', () => {
        renderCart(); // Pastikan keranjang di-render sebelum dibuka
        openModal(cartModal);
    });

    // Tutup Modal saat tombol 'x' diklik
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            closeModal(e.target.closest('.modal'));
        });
    });

    // Tutup Modal saat user klik di luar area modal
    window.addEventListener('click', (e) => {
        if (e.target === registerModal) closeModal(registerModal);
        if (e.target === cartModal) closeModal(cartModal);
        if (e.target === checkoutModal) closeModal(checkoutModal);
    });

    // 4.4. Formulir Pendaftaran UMKM
    document.getElementById('umkm-register-form').addEventListener('submit', (event) => {
        event.preventDefault();
        
        // Ambil data form (simulasi pengiriman data)
        const name = document.getElementById('umkm-name').value;
        const phone = document.getElementById('umkm-phone').value;

        // Versi nyata: Kirim data ke server
        
        alert(`Pendaftaran UMKM ${name} berhasil disimulasikan! Tim kami akan menghubungi Anda di ${phone} untuk verifikasi. Terima kasih!`);
        
        // Reset dan tutup modal
        event.target.reset();
        closeModal(registerModal);
    });

    // 4.5. Tombol Lanjutkan ke Pembayaran (Checkout)
    document.getElementById('checkout-btn').addEventListener('click', () => {
        if (cart.length === 0) {
            alert('Keranjang Anda kosong. Silakan tambahkan produk terlebih dahulu.');
            return;
        }

        // Render ringkasan pesanan di modal checkout
        const orderSummaryDetails = document.getElementById('order-summary-details');
        orderSummaryDetails.innerHTML = '<h4>Item Dipesan:</h4>';

        cart.forEach(item => {
            const itemSubtotal = item.price * item.quantity;
            const detailElement = document.createElement('p');
            detailElement.innerHTML = `**${item.quantity}x ${item.name}** (@Rp ${formatRupiah(item.price)}) = Rp ${formatRupiah(itemSubtotal)}`;
            orderSummaryDetails.appendChild(detailElement);
        });

        closeModal(cartModal);
        openModal(checkoutModal);
    });

    // 4.6. Formulir Konfirmasi Pesanan COD
    document.getElementById('checkout-form').addEventListener('submit', (event) => {
        event.preventDefault();
        
        const buyerName = document.getElementById('buyer-name').value;
        const buyerPhone = document.getElementById('buyer-phone').value;
        const buyerAddress = document.getElementById('buyer-address').value;
        const total = calculateTotal();
        
        // Versi nyata: Kirim data pesanan dan detail pengiriman ke server
        
        // Skenario Simulasi COD
        alert(
            `✅ PESANAN BERHASIL (Simulasi COD)! \n\n` +
            `Terima kasih, **${buyerName}**!\n` +
            `Total Pesanan: Rp ${formatRupiah(total)}\n` +
            `Alamat Pengiriman: ${buyerAddress}\n\n` +
            `Pesanan Anda akan segera diproses dan Anda akan dihubungi melalui **${buyerPhone}** untuk konfirmasi pengiriman COD. \n\n` +
            `Mohon siapkan uang tunai sesuai total pesanan.`
        );

        // Reset keranjang dan tutup modal
        cart = [];
        saveCart();
        event.target.reset();
        closeModal(checkoutModal);
        renderCart(); // Refresh tampilan keranjang
    });

    // ----------------------------------------------------
    // 5. INISIALISASI
    // ----------------------------------------------------
    updateCartCount(); // Panggil saat halaman dimuat
});
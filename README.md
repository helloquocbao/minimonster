# MiniMonster React

Bản React mobile-first của MiniMonster MVP, đã thêm readiness cho MiniPay.

## Chạy local
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Env
Tạo `.env` từ `.env.example`:

```bash
VITE_API_BASE_URL=http://localhost:8787
VITE_CHAIN_ID=11142220
VITE_ENABLE_MINIPAY=true
VITE_CONTRACT_ADDRESS=0xYourMiniMonsterContract
```

## Tính năng hiện có
- 3 preset wallet
- Monster đổi theo backend analyze + render preview
- Detect injected wallet / MiniPay (`window.ethereum.isMiniPay`)
- Connect wallet
- Switch sang **Celo Sepolia**
- Đọc contract state nếu đã set `VITE_CONTRACT_ADDRESS`
- **Public mint 1 lần / ví**
- Gọi backend để lấy signed payload
- Submit `syncMonsterWithSignature(...)` on-chain

## Flow MiniPay hiện tại
1. Connect wallet
2. Switch sang Celo Sepolia
3. Mint monster
4. Chọn preset / thêm activity
5. Bấm `Sync on-chain`

## Lưu ý
- Để signed sync chạy thật, backend phải được set:
  - `CONTRACT_ADDRESS`
  - `SIGNER_PRIVATE_KEY`
  - `RPC_URL`
- Để test trong MiniPay:
  1. bật Developer Mode trong MiniPay
  2. bật Use Testnet
  3. dùng Load Test Page với URL public hoặc ngrok

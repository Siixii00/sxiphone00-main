// 場景渲染器 - 俯視角2D RPG風格

const SceneRenderer = {
    tileSize: 32, // 每個格子的大小
    
    // 生成場景背景（俯視角）
    generateBackground(sceneKey, width = 800, height = 600) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        switch(sceneKey) {
            case 'cafe':
                this.drawCafeTiles(ctx, width, height);
                break;
            case 'park':
                this.drawParkTiles(ctx, width, height);
                break;
            case 'cinema':
                this.drawCinemaTiles(ctx, width, height);
                break;
            case 'restaurant':
                this.drawRestaurantTiles(ctx, width, height);
                break;
            case 'beach':
                this.drawBeachTiles(ctx, width, height);
                break;
            case 'library':
                this.drawLibraryTiles(ctx, width, height);
                break;
            default:
                this.drawDefaultTiles(ctx, width, height);
        }
        
        return canvas.toDataURL();
    },
    
    // 咖啡廳地板（俯視角）
    drawCafeTiles(ctx, w, h) {
        const tileSize = this.tileSize;
        
        // 木地板格子
        for (let y = 0; y < h; y += tileSize) {
            for (let x = 0; x < w; x += tileSize) {
                // 交替顏色的木板
                const isLight = ((x / tileSize) + (y / tileSize)) % 2 === 0;
                ctx.fillStyle = isLight ? '#8B4513' : '#A0522D';
                ctx.fillRect(x, y, tileSize, tileSize);
                
                // 木紋
                ctx.strokeStyle = 'rgba(139, 69, 19, 0.3)';
                ctx.lineWidth = 1;
                ctx.strokeRect(x, y, tileSize, tileSize);
            }
        }
        
        // 地毯區域（中央）
        const carpetX = w * 0.2;
        const carpetY = h * 0.3;
        const carpetW = w * 0.6;
        const carpetH = h * 0.5;
        
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(carpetX, carpetY, carpetW, carpetH);
        
        // 地毯花紋
        ctx.strokeStyle = 'rgba(139, 0, 0, 0.5)';
        ctx.lineWidth = 2;
        for (let y = carpetY; y < carpetY + carpetH; y += 20) {
            ctx.beginPath();
            ctx.moveTo(carpetX, y);
            ctx.lineTo(carpetX + carpetW, y);
            ctx.stroke();
        }
    },
    
    // 公園草地（俯視角）
    drawParkTiles(ctx, w, h) {
        const tileSize = this.tileSize;
        
        // 草地格子
        for (let y = 0; y < h; y += tileSize) {
            for (let x = 0; x < w; x += tileSize) {
                const shade = Math.random() > 0.5;
                ctx.fillStyle = shade ? '#90EE90' : '#98FB98';
                ctx.fillRect(x, y, tileSize, tileSize);
                
                // 草地紋理
                for (let i = 0; i < 3; i++) {
                    ctx.fillStyle = 'rgba(34, 139, 34, 0.2)';
                    ctx.fillRect(
                        x + Math.random() * tileSize,
                        y + Math.random() * tileSize,
                        2, 3
                    );
                }
            }
        }
        
        // 小徑（從上到下）
        const pathX = w * 0.4;
        const pathW = w * 0.2;
        
        for (let y = 0; y < h; y += tileSize) {
            for (let x = pathX; x < pathX + pathW; x += tileSize) {
                ctx.fillStyle = '#D2B48C';
                ctx.fillRect(x, y, tileSize, tileSize);
                
                // 石頭
                if (Math.random() > 0.7) {
                    ctx.fillStyle = '#A0826D';
                    ctx.beginPath();
                    ctx.arc(
                        x + tileSize / 2,
                        y + tileSize / 2,
                        3 + Math.random() * 3,
                        0, Math.PI * 2
                    );
                    ctx.fill();
                }
            }
        }
    },
    
    // 電影院地板（俯視角）
    drawCinemaTiles(ctx, w, h) {
        const tileSize = this.tileSize;
        
        // 深色地毯
        for (let y = 0; y < h; y += tileSize) {
            for (let x = 0; x < w; x += tileSize) {
                ctx.fillStyle = '#1a1a2e';
                ctx.fillRect(x, y, tileSize, tileSize);
            }
        }
        
        // 走道（中央）
        const aisleX = w * 0.45;
        const aisleW = w * 0.1;
        
        for (let y = 0; y < h; y += tileSize) {
            for (let x = aisleX; x < aisleX + aisleW; x += tileSize) {
                ctx.fillStyle = '#2a2a3e';
                ctx.fillRect(x, y, tileSize, tileSize);
            }
        }
    },
    
    // 餐廳地板（俯視角）
    drawRestaurantTiles(ctx, w, h) {
        const tileSize = this.tileSize;
        
        // 棋盤格地板
        for (let y = 0; y < h; y += tileSize) {
            for (let x = 0; x < w; x += tileSize) {
                const isBlack = ((x / tileSize) + (y / tileSize)) % 2 === 0;
                ctx.fillStyle = isBlack ? '#2C1810' : '#4A2C1A';
                ctx.fillRect(x, y, tileSize, tileSize);
                
                // 光澤效果
                ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
                ctx.fillRect(x, y, tileSize / 2, tileSize / 2);
            }
        }
    },
    
    // 海邊沙灘（俯視角）
    drawBeachTiles(ctx, w, h) {
        const tileSize = this.tileSize;
        
        // 上半部：海洋
        for (let y = 0; y < h * 0.4; y += tileSize) {
            for (let x = 0; x < w; x += tileSize) {
                const depth = y / (h * 0.4);
                const blue = Math.floor(70 + depth * 50);
                ctx.fillStyle = `rgb(30, ${blue}, ${blue + 50})`;
                ctx.fillRect(x, y, tileSize, tileSize);
                
                // 波浪
                if (Math.random() > 0.9) {
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                    ctx.fillRect(x, y, tileSize, 2);
                }
            }
        }
        
        // 下半部：沙灘
        for (let y = h * 0.4; y < h; y += tileSize) {
            for (let x = 0; x < w; x += tileSize) {
                ctx.fillStyle = '#F4A460';
                ctx.fillRect(x, y, tileSize, tileSize);
                
                // 沙粒
                for (let i = 0; i < 2; i++) {
                    ctx.fillStyle = 'rgba(210, 180, 140, 0.5)';
                    ctx.fillRect(
                        x + Math.random() * tileSize,
                        y + Math.random() * tileSize,
                        1, 1
                    );
                }
            }
        }
    },
    
    // 圖書館地板（俯視角）
    drawLibraryTiles(ctx, w, h) {
        const tileSize = this.tileSize;
        
        // 木地板
        for (let y = 0; y < h; y += tileSize) {
            for (let x = 0; x < w; x += tileSize) {
                ctx.fillStyle = '#8B7355';
                ctx.fillRect(x, y, tileSize, tileSize);
                
                // 木紋
                ctx.strokeStyle = 'rgba(139, 115, 85, 0.3)';
                ctx.lineWidth = 1;
                ctx.strokeRect(x, y, tileSize, tileSize);
            }
        }
    },
    
    // 預設地板
    drawDefaultTiles(ctx, w, h) {
        const tileSize = this.tileSize;
        
        for (let y = 0; y < h; y += tileSize) {
            for (let x = 0; x < w; x += tileSize) {
                const isLight = ((x / tileSize) + (y / tileSize)) % 2 === 0;
                ctx.fillStyle = isLight ? '#CCCCCC' : '#DDDDDD';
                ctx.fillRect(x, y, tileSize, tileSize);
            }
        }
    },
    
    // 繪製物件（俯視角）
    drawObject(ctx, obj) {
        ctx.save();
        
        switch(obj.type) {
            case 'table':
                this.drawTableTop(ctx, obj.x, obj.y, obj.width, obj.height);
                break;
            case 'chair':
                this.drawChairTop(ctx, obj.x, obj.y, obj.width, obj.height);
                break;
            case 'counter':
                this.drawCounterTop(ctx, obj.x, obj.y, obj.width, obj.height);
                break;
            case 'bench':
                this.drawBenchTop(ctx, obj.x, obj.y, obj.width, obj.height);
                break;
            case 'tree':
                this.drawTreeTop(ctx, obj.x, obj.y, obj.width, obj.height);
                break;
            case 'flower':
                this.drawFlowerTop(ctx, obj.x, obj.y, obj.width, obj.height);
                break;
            case 'screen':
                this.drawScreenTop(ctx, obj.x, obj.y, obj.width, obj.height);
                break;
            case 'seats':
                this.drawSeatsTop(ctx, obj.x, obj.y, obj.width, obj.height);
                break;
            case 'candle':
                this.drawCandleTop(ctx, obj.x, obj.y, obj.width, obj.height);
                break;
            case 'umbrella':
                this.drawUmbrellaTop(ctx, obj.x, obj.y, obj.width, obj.height);
                break;
            case 'towel':
                this.drawTowelTop(ctx, obj.x, obj.y, obj.width, obj.height);
                break;
            case 'bookshelf':
                this.drawBookshelfTop(ctx, obj.x, obj.y, obj.width, obj.height);
                break;
            case 'plant':
                this.drawPlantTop(ctx, obj.x, obj.y, obj.width, obj.height);
                break;
            case 'path':
                // 路徑已在背景繪製
                break;
        }
        
        ctx.restore();
    },
    
    // 桌子（俯視）
    drawTableTop(ctx, x, y, w, h) {
        // 桌面
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(x, y, w, h);
        
        // 邊框
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, w, h);
        
        // 桌面紋理
        ctx.fillStyle = 'rgba(139, 69, 19, 0.3)';
        ctx.fillRect(x + 5, y + 5, w - 10, h - 10);
    },
    
    // 椅子（俯視）
    drawChairTop(ctx, x, y, w, h) {
        // 椅座
        ctx.fillStyle = '#654321';
        ctx.fillRect(x, y, w, h);
        
        // 椅背（上方）
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(x, y - h * 0.3, w, h * 0.3);
        
        ctx.strokeStyle = '#4A2C1A';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);
    },
    
    // 吧台（俯視）
    drawCounterTop(ctx, x, y, w, h) {
        // 吧台主體
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(x, y, w, h);
        
        // 吧台面
        ctx.fillStyle = '#D2691E';
        ctx.fillRect(x, y, w, h * 0.2);
        
        // 邊框
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, w, h);
    },
    
    // 長椅（俯視）
    drawBenchTop(ctx, x, y, w, h) {
        // 椅座
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(x, y, w, h);
        
        // 椅背
        ctx.fillStyle = '#654321';
        ctx.fillRect(x, y - h * 0.2, w, h * 0.2);
        
        ctx.strokeStyle = '#4A2C1A';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);
    },
    
    // 樹木（俯視）
    drawTreeTop(ctx, x, y, w, h) {
        // 樹冠（圓形）
        ctx.fillStyle = '#228B22';
        ctx.beginPath();
        ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 深色陰影
        ctx.fillStyle = '#1a6b1a';
        ctx.beginPath();
        ctx.arc(x + w / 2, y + h / 2, w / 3, 0, Math.PI * 2);
        ctx.fill();
        
        // 樹幹（小圓）
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.arc(x + w / 2, y + h / 2, w / 6, 0, Math.PI * 2);
        ctx.fill();
    },
    
    // 花朵（俯視）
    drawFlowerTop(ctx, x, y, w, h) {
        // 花瓣
        const colors = ['#FF69B4', '#FFB6C1', '#FF1493'];
        for (let i = 0; i < 4; i++) {
            const angle = (i * Math.PI) / 2;
            const px = x + w / 2 + Math.cos(angle) * w * 0.3;
            const py = y + h / 2 + Math.sin(angle) * h * 0.3;
            
            ctx.fillStyle = colors[i % colors.length];
            ctx.beginPath();
            ctx.arc(px, py, w * 0.2, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // 花心
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(x + w / 2, y + h / 2, w * 0.15, 0, Math.PI * 2);
        ctx.fill();
    },

    // 螢幕（俯視）
    drawScreenTop(ctx, x, y, w, h) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, w, h);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
    },

    // 座位（俯視）
    drawSeatsTop(ctx, x, y, w, h) {
        const rows = 2;
        const cols = 6;
        const seatW = w / cols;
        const seatH = h / rows;
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const sx = x + c * seatW + 4;
                const sy = y + r * seatH + 4;
                ctx.fillStyle = '#2f1b3f';
                ctx.fillRect(sx, sy, seatW - 8, seatH - 8);
                ctx.strokeStyle = '#4c1d95';
                ctx.lineWidth = 2;
                ctx.strokeRect(sx, sy, seatW - 8, seatH - 8);
            }
        }
    },

    // 蠟燭（俯視）
    drawCandleTop(ctx, x, y, w, h) {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(x + w / 2, y + 4, w * 0.35, 0, Math.PI * 2);
        ctx.fill();
    },

    // 陽傘（俯視）
    drawUmbrellaTop(ctx, x, y, w, h) {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + w / 2, y + h / 2);
        ctx.lineTo(x + w / 2, y + h);
        ctx.stroke();
    },

    // 毛巾（俯視）
    drawTowelTop(ctx, x, y, w, h) {
        ctx.fillStyle = '#60a5fa';
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
    },

    // 書櫃（俯視）
    drawBookshelfTop(ctx, x, y, w, h) {
        ctx.fillStyle = '#6b4f3f';
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = '#3f2a1d';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, w, h);
        const shelfY = y + h * 0.35;
        ctx.strokeStyle = '#2f2016';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 6, shelfY);
        ctx.lineTo(x + w - 6, shelfY);
        ctx.stroke();
    },

    // 盆栽（俯視）
    drawPlantTop(ctx, x, y, w, h) {
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#8b5e3c';
        ctx.fillRect(x + w * 0.25, y + h * 0.65, w * 0.5, h * 0.25);
    }
};

// 導出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SceneRenderer;
}

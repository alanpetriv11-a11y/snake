class SnakeGame {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 20;
        this.columns = this.canvas.width / this.gridSize;
        this.rows = this.canvas.height / this.gridSize;
        
        this.snake = [];
        this.food = { x: 0, y: 0 };
        this.direction = 'right';
        this.nextDirection = 'right';
        this.score = 0;
        this.gameInterval = null;
        this.isRunning = false;
        this.speed = 100; 
        
        this.colors = {
            snake: '#00f2ff',
            snakeHead: '#ffffff',
            food: '#ff00ff',
            grid: 'rgba(255, 255, 255, 0.05)'
        };

        this.onGameOver = null;
    }

    init() {
        this.snake = [
            { x: 10, y: 10 },
            { x: 9, y: 10 },
            { x: 8, y: 10 }
        ];
        this.direction = 'right';
        this.nextDirection = 'right';
        this.score = 0;
        this.spawnFood();
        this.draw();
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.gameInterval = setInterval(() => this.update(), this.speed);
    }

    stop() {
        this.isRunning = false;
        clearInterval(this.gameInterval);
    }

    reset() {
        this.stop();
        this.init();
    }

    handleInput(key) {
        if (!this.isRunning) return;

        const keyMap = {
            'ArrowUp': 'up',
            'ArrowDown': 'down',
            'ArrowLeft': 'left',
            'ArrowRight': 'right',
            'w': 'up',
            's': 'down',
            'a': 'left',
            'd': 'right'
        };

        const newDir = keyMap[key];
        if (!newDir) return;

        if (newDir === 'up' && this.direction !== 'down') this.nextDirection = 'up';
        if (newDir === 'down' && this.direction !== 'up') this.nextDirection = 'down';
        if (newDir === 'left' && this.direction !== 'right') this.nextDirection = 'left';
        if (newDir === 'right' && this.direction !== 'left') this.nextDirection = 'right';
    }

    spawnFood() {
        let newFood;
        while (true) {
            newFood = {
                x: Math.floor(Math.random() * this.columns),
                y: Math.floor(Math.random() * this.rows)
            };
            let collision = false;
            for (let segment of this.snake) {
                if (segment.x === newFood.x && segment.y === newFood.y) {
                    collision = true;
                    break;
                }
            }
            if (!collision) break;
        }
        this.food = newFood;
    }

    update() {
        this.direction = this.nextDirection;
        const head = { ...this.snake[0] };

        if (this.direction === 'up') head.y--;
        if (this.direction === 'down') head.y++;
        if (this.direction === 'left') head.x--;
        if (this.direction === 'right') head.x++;

        if (head.x < 0 || head.x >= this.columns || head.y < 0 || head.y >= this.rows) {
            this.gameOver();
            return;
        }

        for (let i = 0; i < this.snake.length; i++) {
            if (this.snake[i].x === head.x && this.snake[i].y === head.y) {
                this.gameOver();
                return;
            }
        }

        this.snake.unshift(head);

        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.spawnFood();
            if (this.speed > 50) {
                clearInterval(this.gameInterval);
                this.speed -= 1;
                this.gameInterval = setInterval(() => this.update(), this.speed);
            }
            const event = new CustomEvent('scoreUpdate', { detail: this.score });
            window.dispatchEvent(event);
        } else {
            this.snake.pop();
        }

        this.draw();
    }

    gameOver() {
        this.stop();
        if (this.onGameOver) this.onGameOver(this.score);
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.strokeStyle = this.colors.grid;
        this.ctx.lineWidth = 1;
        for (let x = 0; x <= this.canvas.width; x += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        for (let y = 0; y <= this.canvas.height; y += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }

        this.ctx.fillStyle = this.colors.food;
        this.ctx.shadowBlur = 15;
        this.ctx.shadowColor = this.colors.food;
        this.ctx.beginPath();
        this.ctx.arc(
            this.food.x * this.gridSize + this.gridSize / 2,
            this.food.y * this.gridSize + this.gridSize / 2,
            this.gridSize / 2.5,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
        this.ctx.shadowBlur = 0;

        this.snake.forEach((segment, index) => {
            const isHead = index === 0;
            this.ctx.fillStyle = isHead ? this.colors.snakeHead : this.colors.snake;
            
            if (isHead) {
                this.ctx.shadowBlur = 20;
                this.ctx.shadowColor = this.colors.snake;
            }

            const x = segment.x * this.gridSize;
            const y = segment.y * this.gridSize;
            const padding = 2;
            
            this.ctx.beginPath();
            this.ctx.roundRect(
                x + padding, 
                y + padding, 
                this.gridSize - padding * 2, 
                this.gridSize - padding * 2, 
                isHead ? 8 : 4
            );
            this.ctx.fill();
            
            if (isHead) {
                this.ctx.shadowBlur = 0;
            }
        });
    }
}

window.SnakeGame = SnakeGame;

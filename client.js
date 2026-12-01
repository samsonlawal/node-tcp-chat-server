const net = require('net')
const readline = require('readline/promises')

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,

})

const clearLine = (dir) => {
    return new Promise((resolve, reject) => { 
        process.stdout.clearLine(dir, () => {
            resolve()
        })
     })
    
}

const moveCursor = (dx, dy) => {
    return new Promise((resolve, reject) => { 
        process.stdout.moveCursor(dx, dy, () => {
            resolve()
        })

     })
}

let isClosing = false


const USER_COLORS = [
    '\x1b[1;36m', // bold cyan
    '\x1b[1;32m', // bold green
    '\x1b[1;33m', // bold yellow
    '\x1b[1;35m', // bold magenta
    '\x1b[1;34m', // bold blue
    '\x1b[1;91m', // bold bright red
]
const RESET = '\x1b[0m'

const colorizeId = (id) => {
    const index = Math.abs((parseInt(id, 10)) - 1) % USER_COLORS.length
    return `${USER_COLORS[index]}${id}${RESET}`
}

let id;
const username = process.argv[2] || '';



const socket = net.createConnection(
    { host: "127.0.0.1", port: 4090},
    async () => {

    
        console.log('\x1b[32mconnected to server!\x1b[0m')
        // console.log(username)
   //      console.log(socket)

        socket.write(`username-${username}`);   

        let messageAsk = async () => {
            try{
                const message = await rl.question("\x1b[2mWhat's your message? >\x1b[0m ")
                // moveCursor up once
                await moveCursor(0, -1)
                // clear the current line of the cursor
                await clearLine(0)
                socket.write(`${id}-message-${message}`);
            } catch(err) {
                if(err.name === 'AbortError') return;
                if(err.code === 'ERR_USE_AFTER_CLOSE') return;
                console.log(err)
                }   
        }

        


    socket.on("data", async (data) => {
        console.log()

        await moveCursor(0, -1)
        await clearLine(0)

        if(data.toString('utf-8').substring(0, 2) === 'id') {
            id = data.toString('utf-8').substring(3)
            console.log(`Your id is ${colorizeId(id)}!\n`)
        } else {
            console.log(data.toString('utf-8'))
        }

    !isClosing && !socket.destroyed && !socket.readableEnded && messageAsk();
    })

})

socket.on('end', () => {
    clearLine(0)
    console.log('connection ended!')
})



// node -e "console.log('\x1b[45;97m hello \x1b[0m')"

function shutter() {
    isClosing = true

    rl.close()
    socket.end()
}

rl.on('SIGINT', shutter)

socket.on('error', (error) => {
    if (error.code === 'ECONNRESET') {
        console.log('\n\x1b[33mServer closed.\x1b[0m')
    } else if (error.code === 'ECONNREFUSED') {
        console.log('\x1b[31mCould not connect — is the server running?\x1b[0m')
    } else {
        console.error('Connection error:', error.message)
    }
})

socket.on('close', () => {
    isClosing = true
    rl.close()
})

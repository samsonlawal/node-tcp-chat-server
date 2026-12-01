const net = require("net")
const readline = require('readline/promises')

const server = net.createServer()


// const moveCursor = (dx, dy) => {
//     return new Promise((resolve, reject) => { 
//         process.stdout.moveCursor(dx, dy, () => {
//             resolve()
//         })

//      })
// }

const USER_COLORS = [
    '\x1b[1;36m', // bold cyan
    '\x1b[1;32m', // bold green
    '\x1b[1;33m', // bold yellow
    '\x1b[1;35m', // bold magenta
    '\x1b[1;34m', // bold blue
    '\x1b[1;91m', // bold bright red
]
const RESET = '\x1b[0m'

const colorizeUser = (id, label = `User ${id}`) => {
    const index = Math.abs((parseInt(id, 10) || 1) - 1) % USER_COLORS.length
    return `${USER_COLORS[index]}${label}${RESET}`
}

const clients = []
let isShuttingDown = false


server.on("connection", (socket) => {

    const clientId = clients.length + 1
    let username;



    // clients.map((client) => {
    //     client.socket.write(`${colorizeUser(clientId)} \x1b[32mjoined!${RESET}`)
    // })
    // socket.write(`id-${clientId}`)
    // console.log(`A new connection (${colorizeUser(clientId)})`)

    socket.on('data', (data) => {
        const dataString = data.toString("utf-8")


        if(dataString.includes('username')) {
            const index = dataString.indexOf('username-')
            username  = dataString.substring(index + 9) || `Anonymous-${clientId}`

            clients.map((client) => {
                if(clientId.toString() !== client.id) {
                    client.socket.write(`${colorizeUser(clientId, username)} \x1b[32mjoined!${RESET}`)
                }
            })
            socket.write(`Your username is ${colorizeUser(clientId, username)}`)
            console.log(`A new connection, ${colorizeUser(clientId, username)} joined!`)

            clients.push({id: clientId.toString(), socket, username })

            return;
        }



        
        const id = dataString.substring(0, dataString.indexOf('-'))
        const message = dataString.substring(dataString.indexOf('-message-') + 9)  

        console.log(`> ${colorizeUser(clientId, username)}: ${message}`)
        clients.map((client) => {
        client.socket.write(`> ${colorizeUser(clientId, username)}: ${message}`)  
        })
    })

    // socket.on('end', () => {
    //     clients.map((client) => {
    //         client.socket.write(`${colorizeUser(clientId)} \x1b[31mleft!${RESET}`)
    //     })
    // })


    // clients.push({id: clientId.toString(), socket, username })
    // console.log(clients)

    socket.on('close', () => {
        const index = clients.findIndex((client) => client.id === clientId.toString())
        if (index !== -1) {
            clients.splice(index, 1)
        }

        console.log(`${colorizeUser(clientId, username)} \x1b[31mleft!${RESET}`)
        clients.forEach((client) => {
            if (!client.socket.destroyed) {
                client.socket.write(`${colorizeUser(clientId, username)} \x1b[31mleft!${RESET}`)
            }
        })
    })

    socket.on('error', (error) => {
        if (error.code === 'ECONNRESET') {
            console.log(`${colorizeUser(clientId)} disconnected abruptly`)
        } else {
            console.error(`Socket error for ${colorizeUser(clientId)}:`, error.message)
        }
    })



})

server.listen(4090, '127.0.0.1', () => {
    console.log(`Server is listening on`, server.address())
})



// display data both in server and in the user's reminal and then 
// showing the wgats your message aftyer sending 



// What happens when user sends a data .....socket.on('data')
// the whats your message and notifications escapes with readline and 
// custom chat commands

function shutdown() {
    console.log(`Shutting down server!`)
    
    clients.forEach((client) => {
        if(!client.socket.deddstroyed) {
        client.socket.end('\x1b[33mServer closed. Goodbye!\x1b[0m')
        }
    })

    server.close(() =>{
        process.exit(0)
    })
}

process.on('SIGINT', shutdown)
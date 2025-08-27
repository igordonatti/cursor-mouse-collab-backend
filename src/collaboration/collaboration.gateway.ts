/* eslint-disable @typescript-eslint/no-unused-vars */
import { Logger } from '@nestjs/common';
import {
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

// Interface para definir a estrutura do nosso usuário conectado
interface ConnectedUser {
  id: string;
  color: string;
}

@WebSocketGateway()
export class CollaborationGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;
  private logger: Logger = new Logger('AppGateway');
  private connectedUsers = new Map<string, ConnectedUser>();

  @SubscribeMessage('msgToServer')
  handleMessage(@MessageBody() message: string): void {
    this.server.emit('msgToClient', message);
  }

  handleConnection(client: Socket, ...args: any[]) {
    this.logger.log(`Cliente conectado: ${client.id}`);

    // Cria um novo usuário com uma cor aleatória
    const newUser: ConnectedUser = {
      id: client.id,
      color: `#${Math.floor(Math.random() * 16777215).toString(16)}`,
    };

    // Armazena o novo usuário
    this.connectedUsers.set(client.id, newUser);

    // Envia para TODOS os usuários que um novo cliente entrou
    client.broadcast.emit('user-joined', newUser);

    // Envia para o cliente que ACABOU de se conectar a lista de usuários JÁ existentes
    const existingUsers = Array.from(this.connectedUsers.values());
    client.emit('existing-users', existingUsers);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Cliente desconectado: ${client.id}`);
  }
}

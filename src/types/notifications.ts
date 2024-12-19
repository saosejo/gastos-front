export interface ListInvitation {
  id: string;
  listId: string;
  listName: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  sentAt: string;
  status: 'pending' | 'accepted' | 'declined';
}
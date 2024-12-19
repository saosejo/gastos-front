import React from 'react';
import { X, Check } from 'lucide-react';
import type { ListInvitation } from '../../types/notifications';

interface NotificationListProps {
  invitations: ListInvitation[];
  onAccept: (invitationId: string) => void;
  onDecline: (invitationId: string) => void;
}

export function NotificationList({ invitations, onAccept, onDecline }: NotificationListProps) {
  if (invitations.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500">
        No pending invitations
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-200">
      {invitations.map((invitation) => (
        <div key={invitation.id} className="p-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-900">
                {invitation.senderName} shared "{invitation.listName}" with you
              </p>
              <p className="text-sm text-gray-500 mt-1">
                {new Date(invitation.sentAt).toLocaleDateString()}
              </p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => onAccept(invitation.id)}
                className="p-1 text-green-600 hover:text-green-700 rounded-full hover:bg-green-50"
              >
                <Check className="w-5 h-5" />
              </button>
              <button
                onClick={() => onDecline(invitation.id)}
                className="p-1 text-red-600 hover:text-red-700 rounded-full hover:bg-red-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
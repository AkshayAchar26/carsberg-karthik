import React from 'react';
import { Modal } from 'antd';
import { Phone, ArrowUpRight } from 'lucide-react';
import { useCallModal } from '@/src/context/CallModalContext';
import studioData from '@/src/data/studio.json';

export function CallPickerModal() {
  const { open, closeCallModal } = useCallModal();

  return (
    <Modal
      open={open}
      onCancel={closeCallModal}
      footer={null}
      width={440}
      centered
      destroyOnHidden
      title={
        <div>
          <div className="text-xs font-medium text-[#8CB7AE]">Direct Studio Contacts</div>
          <div className="font-display text-lg font-bold text-[#F2F4F7] mt-0.5">
            Choose Who to Call
          </div>
        </div>
      }
    >
      <div className="space-y-3 pt-1">
        {studioData.contact.phoneContacts.map((contact) => (
          <a
            key={contact.href}
            href={contact.href}
            onClick={closeCallModal}
            className="flex items-center justify-between gap-4 rounded-[12px] border border-white/[0.1] bg-[#161E1C] p-4 hover:border-[#1B897E]/60 hover:bg-[#1B2623] transition-colors group"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#1B897E]/15 border border-[#1B897E]/30 text-[#1B897E] group-hover:bg-[#1B897E] group-hover:text-white transition-colors">
                <Phone className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="font-display text-sm font-bold text-white truncate">
                  {contact.name}
                </div>
                <div className="text-[11px] text-[#9BA3B0] truncate">{contact.role}</div>
                <div className="font-mono-num text-sm font-semibold text-[#C9E5D9] mt-0.5">
                  {contact.display}
                </div>
              </div>
            </div>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-[#9BA3B0] group-hover:text-white transition-colors"
              aria-hidden="true"
            />
          </a>
        ))}
      </div>
    </Modal>
  );
}

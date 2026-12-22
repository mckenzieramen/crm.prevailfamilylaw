export const SCHEMA={
  "leads": {
    "name": "required",
    "email": "email",
    "phone": "text",
    "source": "required",
    "service": "required",
    "status": [
      "New enquiry",
      "Contacted",
      "Intake sent",
      "Intake completed",
      "Consultation booked",
      "Retained",
      "On hold",
      "Completed",
      "Lost lead",
      "Closed"
    ],
    "priority": [
      "Normal",
      "Low",
      "Medium",
      "High",
      "Urgent"
    ],
    "assigned": "text",
    "assigned_uid": "text",
    "assigned_by": "text",
    "assigned_by_uid": "text",
    "next_followup": "date",
    "tags": "text",
    "notes": "text",
    "legal_timing": "text",
    "separated": "text",
    "enquiry_reason": "text",
    "preferred_contact": "text",
    "intake_details": "text"
  },
  "contacts": {
    "name": "required",
    "email": "email",
    "phone": "text",
    "status": ["", "Open", "Pending", "On hold", "Solved", "Closed"],
    "stage": ["", "New Lead", "Contacted", "Intake Sent", "Intake Completed", "Consultation Booked", "Client", "Completed", "On Hold", "Lost Lead", "Closed", "Referral Partner", "Other"],
    "priority": ["", "Low", "Medium", "High", "Urgent"],
    "type": [
      "Prospective client",
      "Client",
      "Referral partner",
      "Not Proceeding",
      "Other"
    ],
    "service": "text",
    "assigned": "text",
    "assigned_uid": "text",
    "assigned_by": "text",
    "assigned_by_uid": "text",
    "tags": "text",
    "notes": "text",
    "legal_timing": "text",
    "separated": "text",
    "enquiry_reason": "text",
    "preferred_contact": "text",
    "intake_details": "text"
  },
  "calls": {
    "contact": "required",
    "phone": "text",
    "direction": [
      "Outbound",
      "Inbound"
    ],
    "status": [
      "Answered",
      "No answer",
      "Left voicemail",
      "Voicemail full",
      "Rejected",
      "Wrong number",
      "Busy",
      "Voicemail",
      "Missed",
      "Failed"
    ],
    "followup_status": ["", "Need follow-up", "Finished", "Not to proceed"],
    "date": "date",
    "time": "text",
    "duration": "number",
    "next_followup": "date",
    "notes": "text",
    "summary": "text"
  },
  "conversations": {
    "contact": "required",
    "channel": [
      "Email",
      "SMS",
      "WhatsApp",
      "Other"
    ],
    "direction": [
      "Outbound",
      "Inbound"
    ],
    "subject": "text",
    "message": "required",
    "date": "date",
    "status": [
      "Logged",
      "Draft",
      "Sent",
      "Received"
    ],
    "recipient": "email"
  },
  "intakes": {
    "contact": "required",
    "service": "required",
    "status": [
      "Not sent",
      "Sent",
      "Completed",
      "Needs review"
    ],
    "sent_date": "date",
    "completed_date": "date",
    "notes": "text"
  },
  "appointments": {
    "contact": "required",
    "service": "required",
    "date": "date_required",
    "time": "required",
    "duration": "positive",
    "status": [
      "Scheduled",
      "Confirmed",
      "Completed",
      "Cancelled",
      "No show"
    ],
    "fee": "number",
    "location": "text",
    "notes": "text"
  },
  "tasks": {
    "title": "required",
    "contact": "text",
    "date": "date",
    "priority": [
      "Normal",
      "High",
      "Urgent"
    ],
    "status": [
      "To do",
      "In progress",
      "Completed"
    ],
    "assigned": "text",
    "assigned_uid": "text",
    "assigned_by": "text",
    "assigned_by_uid": "text",
    "created_by": "text",
    "created_by_uid": "text",
    "notes": "text",
    "followup_kind": ["", "leads", "contacts", "calls"],
    "followup_id": "text"
  },
  "payments": {
    "contact": "required",
    "description": "required",
    "amount": "number_required",
    "date": "date_required",
    "status": [
      "Pending",
      "Paid",
      "Refunded",
      "Waived"
    ],
    "method": [
      "Bank transfer",
      "Card",
      "Cash",
      "Other"
    ],
    "reference": "text",
    "notes": "text"
  },
  "matters": {
    "title": "required",
    "contact": "required",
    "reference": "text",
    "service": "required",
    "status": [
      "Open",
      "On hold",
      "Closed"
    ],
    "assigned": "text",
    "date": "date",
    "notes": "text"
  }
};
export const DEFAULTS={
  "leads": {
    "status": "New enquiry",
    "priority": "Medium"
  },
  "contacts": {
    "type": "Prospective client"
  },
  "calls": {
    "direction": "Outbound",
    "status": "No answer",
    "duration": 0
  },
  "conversations": {
    "channel": "Email",
    "direction": "Outbound",
    "status": "Logged"
  },
  "intakes": {
    "status": "Not sent"
  },
  "appointments": {
    "duration": 30,
    "fee": 99,
    "status": "Scheduled"
  },
  "tasks": {
    "priority": "Normal",
    "status": "To do"
  },
  "payments": {
    "status": "Pending",
    "amount": 99,
    "method": "Bank transfer"
  },
  "matters": {
    "status": "Open"
  }
};
export const CFG={
  "firm": "Prevail Family Law",
  "consultation_fee": 99,
  "consultation_duration": 30,
  "office_start": "08:30",
  "office_end": "17:30",
  "intake_url": "",
  "booking_url": "",
  "business_email": "",
  "business_phone": "",
  "timezone": "Australia/Sydney"
};

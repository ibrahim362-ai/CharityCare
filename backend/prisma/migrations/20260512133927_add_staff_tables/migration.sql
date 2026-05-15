-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "role" VARCHAR(20) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(50),
    "password_hash" VARCHAR(255) NOT NULL,
    "is_verified" BOOLEAN DEFAULT false,
    "status" VARCHAR(20) DEFAULT 'pending',
    "two_factor_secret" VARCHAR(255),
    "two_factor_enabled" BOOLEAN DEFAULT false,
    "profile_photo" VARCHAR(500),
    "address" TEXT,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "children" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(255) NOT NULL,
    "dob" DATE NOT NULL,
    "gender" VARCHAR(10),
    "health_status" TEXT,
    "education_status" TEXT,
    "profile_photo" VARCHAR(500),
    "progress_notes" JSONB DEFAULT '[]',
    "background_story" TEXT,
    "special_needs" TEXT,
    "created_by" UUID,
    "status" VARCHAR(20) DEFAULT 'active',
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "children_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "donations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "donor_id" UUID,
    "child_id" UUID,
    "amount" DECIMAL(12,2),
    "currency" VARCHAR(10) DEFAULT 'ETB',
    "payment_method" VARCHAR(50),
    "status" VARCHAR(20) DEFAULT 'pending',
    "transaction_id" VARCHAR(255),
    "is_recurring" BOOLEAN DEFAULT false,
    "recurring_frequency" VARCHAR(20),
    "receipt_url" VARCHAR(500),
    "notes" TEXT,
    "metadata" JSONB,
    "donor_name" VARCHAR(255),
    "donor_email" VARCHAR(255),
    "donor_contact" VARCHAR(100),
    "donor_type" VARCHAR(20),
    "donation_type" VARCHAR(100),
    "items" TEXT,
    "value" DECIMAL(12,2),
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "donations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "type" VARCHAR(50) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "body" TEXT NOT NULL,
    "excerpt" TEXT,
    "featured_image" VARCHAR(500),
    "meta" JSONB,
    "created_by" UUID,
    "published" BOOLEAN DEFAULT false,
    "published_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "content_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "foster_requests" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "child_id" UUID,
    "requester_name" VARCHAR(255) NOT NULL,
    "requester_email" VARCHAR(255) NOT NULL,
    "requester_phone" VARCHAR(50),
    "request_type" VARCHAR(20),
    "status" VARCHAR(20) DEFAULT 'pending',
    "notes" TEXT,
    "reviewed_by" UUID,
    "reviewed_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "foster_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID,
    "type" VARCHAR(20),
    "title" VARCHAR(255),
    "message" TEXT NOT NULL,
    "is_read" BOOLEAN DEFAULT false,
    "metadata" JSONB,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID,
    "action" VARCHAR(255) NOT NULL,
    "resource_type" VARCHAR(100),
    "resource_id" UUID,
    "description" TEXT,
    "ip_address" VARCHAR(50),
    "user_agent" TEXT,
    "metadata" JSONB,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_reports" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "child_id" UUID,
    "report_date" DATE NOT NULL,
    "food" TEXT,
    "health" TEXT,
    "activities" TEXT,
    "mood" VARCHAR(20) DEFAULT 'happy',
    "note" TEXT,
    "created_by" UUID,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "daily_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "email_verification_tokens" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID,
    "token" VARCHAR(255) NOT NULL,
    "expires_at" TIMESTAMP(6) NOT NULL,
    "used" BOOLEAN DEFAULT false,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "email_verification_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "password_reset_tokens" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID,
    "token" VARCHAR(255) NOT NULL,
    "expires_at" TIMESTAMP(6) NOT NULL,
    "used" BOOLEAN DEFAULT false,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "password_reset_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "medical_records" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "child_id" UUID,
    "record_type" VARCHAR(50) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "diagnosis" TEXT,
    "treatment" TEXT,
    "medications" JSONB DEFAULT '[]',
    "vital_signs" JSONB,
    "allergies" TEXT,
    "notes" TEXT,
    "next_appointment" TIMESTAMP(6),
    "created_by" UUID,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "medical_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenance_logs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "area" VARCHAR(100) NOT NULL,
    "task_type" VARCHAR(50) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "status" VARCHAR(20) DEFAULT 'pending',
    "priority" VARCHAR(20) DEFAULT 'medium',
    "supplies_used" JSONB DEFAULT '[]',
    "supplies_needed" JSONB DEFAULT '[]',
    "estimated_cost" DECIMAL(10,2),
    "actual_cost" DECIMAL(10,2),
    "completed_at" TIMESTAMP(6),
    "created_by" UUID,
    "assigned_to" UUID,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "maintenance_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "security_logs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "event_type" VARCHAR(50) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "location" VARCHAR(100),
    "severity" VARCHAR(20) DEFAULT 'low',
    "status" VARCHAR(20) DEFAULT 'open',
    "involved_persons" JSONB DEFAULT '[]',
    "actions_taken" TEXT,
    "follow_up_required" BOOLEAN DEFAULT false,
    "resolved_at" TIMESTAMP(6),
    "created_by" UUID,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "security_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "visitor_logs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "visitor_name" VARCHAR(255) NOT NULL,
    "visitor_phone" VARCHAR(50),
    "visitor_email" VARCHAR(255),
    "visitor_id_type" VARCHAR(50),
    "visitor_id_number" VARCHAR(100),
    "purpose" VARCHAR(255) NOT NULL,
    "person_to_visit" VARCHAR(255),
    "entry_time" TIMESTAMP(6) NOT NULL,
    "exit_time" TIMESTAMP(6),
    "status" VARCHAR(20) DEFAULT 'checked_in',
    "notes" TEXT,
    "emergency_contact" VARCHAR(255),
    "created_by" UUID,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "visitor_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventory" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "item_name" VARCHAR(255) NOT NULL,
    "category" VARCHAR(100) NOT NULL,
    "subcategory" VARCHAR(100),
    "unit" VARCHAR(50) NOT NULL,
    "main_stock" INTEGER DEFAULT 0,
    "weekly_stock" INTEGER DEFAULT 0,
    "daily_stock" INTEGER DEFAULT 0,
    "min_threshold" INTEGER DEFAULT 10,
    "max_threshold" INTEGER DEFAULT 1000,
    "reorder_level" INTEGER DEFAULT 20,
    "unit_cost" DECIMAL(10,2),
    "supplier" VARCHAR(255),
    "supplier_contact" VARCHAR(255),
    "description" TEXT,
    "storage_location" VARCHAR(100),
    "expiry_date" DATE,
    "batch_number" VARCHAR(100),
    "created_by" UUID,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inventory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stock_transfers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "inventory_id" UUID,
    "transfer_type" VARCHAR(20) NOT NULL,
    "from_level" VARCHAR(20) NOT NULL,
    "to_level" VARCHAR(20) NOT NULL,
    "quantity" INTEGER NOT NULL,
    "reason" VARCHAR(255),
    "notes" TEXT,
    "approved_by" UUID,
    "status" VARCHAR(20) DEFAULT 'pending',
    "transferred_by" UUID,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stock_transfers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "consumption_logs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "inventory_id" UUID,
    "quantity" INTEGER NOT NULL,
    "purpose" VARCHAR(255),
    "used_by" VARCHAR(255),
    "notes" TEXT,
    "recorded_by" UUID,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "consumption_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attendance" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "child_id" UUID,
    "date" DATE NOT NULL,
    "status" VARCHAR(20) NOT NULL,
    "check_in" TIMESTAMP(6),
    "check_out" TIMESTAMP(6),
    "activities" JSONB DEFAULT '[]',
    "notes" TEXT,
    "recorded_by" UUID,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "attendance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "staff" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(50),
    "username" VARCHAR(100) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "role" VARCHAR(50) NOT NULL,
    "address" TEXT,
    "emergency_contact" VARCHAR(50),
    "id_number" VARCHAR(50),
    "bio" TEXT,
    "profile_photo" VARCHAR(500),
    "status" VARCHAR(20) DEFAULT 'active',
    "last_password_change" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "staff_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "staff_attendance" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "staff_id" UUID,
    "date" DATE NOT NULL,
    "check_in" TIMESTAMP(6),
    "check_out" TIMESTAMP(6),
    "hours_worked" DECIMAL(4,2),
    "status" VARCHAR(20),
    "notes" TEXT,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "staff_attendance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "staff_tasks" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "staff_id" UUID,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "priority" VARCHAR(20) DEFAULT 'medium',
    "status" VARCHAR(20) DEFAULT 'pending',
    "due_date" DATE,
    "completed_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "staff_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "staff_notifications" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "staff_id" UUID,
    "title" VARCHAR(255) NOT NULL,
    "message" TEXT NOT NULL,
    "type" VARCHAR(20) DEFAULT 'info',
    "is_read" BOOLEAN DEFAULT false,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "staff_notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "idx_users_email" ON "users"("email");

-- CreateIndex
CREATE INDEX "idx_users_role" ON "users"("role");

-- CreateIndex
CREATE INDEX "idx_children_status" ON "children"("status");

-- CreateIndex
CREATE UNIQUE INDEX "donations_transaction_id_key" ON "donations"("transaction_id");

-- CreateIndex
CREATE INDEX "idx_donations_donor" ON "donations"("donor_id");

-- CreateIndex
CREATE INDEX "idx_donations_status" ON "donations"("status");

-- CreateIndex
CREATE INDEX "idx_donations_donor_type" ON "donations"("donor_type");

-- CreateIndex
CREATE INDEX "idx_donations_donation_type" ON "donations"("donation_type");

-- CreateIndex
CREATE UNIQUE INDEX "content_slug_key" ON "content"("slug");

-- CreateIndex
CREATE INDEX "idx_content_type" ON "content"("type");

-- CreateIndex
CREATE INDEX "idx_audit_logs_user" ON "audit_logs"("user_id");

-- CreateIndex
CREATE INDEX "idx_daily_reports_child" ON "daily_reports"("child_id");

-- CreateIndex
CREATE INDEX "idx_daily_reports_date" ON "daily_reports"("report_date");

-- CreateIndex
CREATE INDEX "idx_daily_reports_mood" ON "daily_reports"("mood");

-- CreateIndex
CREATE UNIQUE INDEX "daily_reports_child_id_report_date_key" ON "daily_reports"("child_id", "report_date");

-- CreateIndex
CREATE UNIQUE INDEX "email_verification_tokens_token_key" ON "email_verification_tokens"("token");

-- CreateIndex
CREATE UNIQUE INDEX "password_reset_tokens_token_key" ON "password_reset_tokens"("token");

-- CreateIndex
CREATE INDEX "idx_medical_records_child" ON "medical_records"("child_id");

-- CreateIndex
CREATE INDEX "idx_medical_records_type" ON "medical_records"("record_type");

-- CreateIndex
CREATE INDEX "idx_medical_records_date" ON "medical_records"("created_at");

-- CreateIndex
CREATE INDEX "idx_maintenance_logs_area" ON "maintenance_logs"("area");

-- CreateIndex
CREATE INDEX "idx_maintenance_logs_status" ON "maintenance_logs"("status");

-- CreateIndex
CREATE INDEX "idx_maintenance_logs_priority" ON "maintenance_logs"("priority");

-- CreateIndex
CREATE INDEX "idx_maintenance_logs_date" ON "maintenance_logs"("created_at");

-- CreateIndex
CREATE INDEX "idx_security_logs_type" ON "security_logs"("event_type");

-- CreateIndex
CREATE INDEX "idx_security_logs_severity" ON "security_logs"("severity");

-- CreateIndex
CREATE INDEX "idx_security_logs_status" ON "security_logs"("status");

-- CreateIndex
CREATE INDEX "idx_security_logs_date" ON "security_logs"("created_at");

-- CreateIndex
CREATE INDEX "idx_visitor_logs_name" ON "visitor_logs"("visitor_name");

-- CreateIndex
CREATE INDEX "idx_visitor_logs_entry" ON "visitor_logs"("entry_time");

-- CreateIndex
CREATE INDEX "idx_visitor_logs_status" ON "visitor_logs"("status");

-- CreateIndex
CREATE INDEX "idx_visitor_logs_date" ON "visitor_logs"("created_at");

-- CreateIndex
CREATE INDEX "idx_inventory_category" ON "inventory"("category");

-- CreateIndex
CREATE INDEX "idx_inventory_name" ON "inventory"("item_name");

-- CreateIndex
CREATE INDEX "idx_inventory_main_stock" ON "inventory"("main_stock");

-- CreateIndex
CREATE INDEX "idx_inventory_expiry" ON "inventory"("expiry_date");

-- CreateIndex
CREATE INDEX "idx_stock_transfers_inventory" ON "stock_transfers"("inventory_id");

-- CreateIndex
CREATE INDEX "idx_stock_transfers_type" ON "stock_transfers"("transfer_type");

-- CreateIndex
CREATE INDEX "idx_stock_transfers_status" ON "stock_transfers"("status");

-- CreateIndex
CREATE INDEX "idx_stock_transfers_date" ON "stock_transfers"("created_at");

-- CreateIndex
CREATE INDEX "idx_consumption_logs_inventory" ON "consumption_logs"("inventory_id");

-- CreateIndex
CREATE INDEX "idx_consumption_logs_purpose" ON "consumption_logs"("purpose");

-- CreateIndex
CREATE INDEX "idx_consumption_logs_date" ON "consumption_logs"("created_at");

-- CreateIndex
CREATE INDEX "idx_attendance_child" ON "attendance"("child_id");

-- CreateIndex
CREATE INDEX "idx_attendance_date" ON "attendance"("date");

-- CreateIndex
CREATE INDEX "idx_attendance_status" ON "attendance"("status");

-- CreateIndex
CREATE UNIQUE INDEX "attendance_child_id_date_key" ON "attendance"("child_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "staff_email_key" ON "staff"("email");

-- CreateIndex
CREATE UNIQUE INDEX "staff_username_key" ON "staff"("username");

-- CreateIndex
CREATE UNIQUE INDEX "staff_id_number_key" ON "staff"("id_number");

-- CreateIndex
CREATE INDEX "idx_staff_email" ON "staff"("email");

-- CreateIndex
CREATE INDEX "idx_staff_username" ON "staff"("username");

-- CreateIndex
CREATE INDEX "idx_staff_role" ON "staff"("role");

-- CreateIndex
CREATE INDEX "idx_staff_status" ON "staff"("status");

-- CreateIndex
CREATE INDEX "idx_staff_attendance_staff" ON "staff_attendance"("staff_id");

-- CreateIndex
CREATE INDEX "idx_staff_attendance_date" ON "staff_attendance"("date");

-- CreateIndex
CREATE INDEX "idx_staff_attendance_status" ON "staff_attendance"("status");

-- CreateIndex
CREATE UNIQUE INDEX "staff_attendance_staff_id_date_key" ON "staff_attendance"("staff_id", "date");

-- CreateIndex
CREATE INDEX "idx_staff_tasks_staff" ON "staff_tasks"("staff_id");

-- CreateIndex
CREATE INDEX "idx_staff_tasks_status" ON "staff_tasks"("status");

-- CreateIndex
CREATE INDEX "idx_staff_tasks_priority" ON "staff_tasks"("priority");

-- CreateIndex
CREATE INDEX "idx_staff_tasks_due_date" ON "staff_tasks"("due_date");

-- CreateIndex
CREATE INDEX "idx_staff_notifications_staff" ON "staff_notifications"("staff_id");

-- CreateIndex
CREATE INDEX "idx_staff_notifications_read" ON "staff_notifications"("is_read");

-- CreateIndex
CREATE INDEX "idx_staff_notifications_date" ON "staff_notifications"("created_at");

-- AddForeignKey
ALTER TABLE "children" ADD CONSTRAINT "children_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "donations" ADD CONSTRAINT "donations_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "donations" ADD CONSTRAINT "donations_donor_id_fkey" FOREIGN KEY ("donor_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "content" ADD CONSTRAINT "content_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "foster_requests" ADD CONSTRAINT "foster_requests_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "foster_requests" ADD CONSTRAINT "foster_requests_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "daily_reports" ADD CONSTRAINT "daily_reports_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "daily_reports" ADD CONSTRAINT "daily_reports_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "email_verification_tokens" ADD CONSTRAINT "email_verification_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "password_reset_tokens" ADD CONSTRAINT "password_reset_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "medical_records" ADD CONSTRAINT "medical_records_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "medical_records" ADD CONSTRAINT "medical_records_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "maintenance_logs" ADD CONSTRAINT "maintenance_logs_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "maintenance_logs" ADD CONSTRAINT "maintenance_logs_assigned_to_fkey" FOREIGN KEY ("assigned_to") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "security_logs" ADD CONSTRAINT "security_logs_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "visitor_logs" ADD CONSTRAINT "visitor_logs_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "inventory" ADD CONSTRAINT "inventory_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "stock_transfers" ADD CONSTRAINT "stock_transfers_inventory_id_fkey" FOREIGN KEY ("inventory_id") REFERENCES "inventory"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "stock_transfers" ADD CONSTRAINT "stock_transfers_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "stock_transfers" ADD CONSTRAINT "stock_transfers_transferred_by_fkey" FOREIGN KEY ("transferred_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "consumption_logs" ADD CONSTRAINT "consumption_logs_inventory_id_fkey" FOREIGN KEY ("inventory_id") REFERENCES "inventory"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "consumption_logs" ADD CONSTRAINT "consumption_logs_recorded_by_fkey" FOREIGN KEY ("recorded_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "attendance" ADD CONSTRAINT "attendance_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "attendance" ADD CONSTRAINT "attendance_recorded_by_fkey" FOREIGN KEY ("recorded_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "staff_attendance" ADD CONSTRAINT "staff_attendance_staff_id_fkey" FOREIGN KEY ("staff_id") REFERENCES "staff"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "staff_tasks" ADD CONSTRAINT "staff_tasks_staff_id_fkey" FOREIGN KEY ("staff_id") REFERENCES "staff"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "staff_notifications" ADD CONSTRAINT "staff_notifications_staff_id_fkey" FOREIGN KEY ("staff_id") REFERENCES "staff"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

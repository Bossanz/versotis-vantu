# Product Specification (MVP): TrustAI - AI Governance Platform

## 1. Product Overview
**วิสัยทัศน์:** แพลตฟอร์ม AI Governance ที่ช่วยให้ B2B AI Startups จัดการและเตรียมความพร้อมสำหรับมาตรฐานสากล **ISO 42001** (AI Management System) และ **NIST AI RMF** (Risk Management Framework) ได้ในที่เดียว เพื่อสร้างความน่าเชื่อถือและผ่านกระบวนการ Vendor Security Review ของลูกค้าระดับ Enterprise

## 2. Target Audience
* **Primary:** B2B AI Startups, AI SaaS Companies
* **User Persona:**
  * **Founder / CTO:** ต้องการ Dashboard ดูความพร้อมว่าบริษัทผ่านเกณฑ์กี่เปอร์เซ็นต์
  * **Lead Engineer / Compliance Officer:** ผู้ที่ต้องประเมินความเสี่ยงโมเดล (NIST) และทำเอกสารนโยบายองค์กร (ISO)

## 3. The Problem & Solution
* **Problem:** การทำ Compliance สำหรับ AI เป็นเรื่องใหม่ องค์กรสับสนว่า ISO 42001 (เน้นกระบวนการ) กับ NIST AI RMF (เน้นความเสี่ยงเชิงเทคนิค) ต่างกันอย่างไร และต้องทำเอกสารซ้ำซ้อน
* **Solution:** เปลี่ยนข้อกำหนดของทั้ง 2 มาตรฐานให้เป็น "Unified Checklist" (ทำหนึ่งครั้ง ตอบโจทย์ทั้งคู่) พร้อม Template ที่สอดคล้องกับมาตรฐานทั้งฝั่งยุโรปและอเมริกา

## 4. Core Features (MVP Scope)

1. **Framework Onboarding & Scoping**
   * ระบบให้ผู้ใช้เลือก Framework เป้าหมาย (ISO 42001, NIST AI RMF หรือ Both)
   * ฟอร์มประเมินบทบาทขององค์กร (Developer, Provider, Deployer) เพื่อปรับแต่ง Checklist ให้ตรงจุด

2. **Unified AI Governance Task Manager**
   * แปลงข้อกำหนดให้เป็น Task ที่เข้าใจง่าย โดยแบ่งตามหมวดหมู่:
     * **ISO 42001 Clauses:** Context, Leadership, Planning, Operation ฯลฯ
     * **NIST AI RMF Core Functions:** GOVERN, MAP, MEASURE, MANAGE
   * **Killer Feature:** Cross-mapping Tagging (เช่น Task "ทำ AI Risk Assessment" เมื่อทำเสร็จ ระบบจะติ๊กถูกให้ทั้งหมวด MAP ของ NIST และ Clause 6.1.2 ของ ISO)

3. **Framework-Specific Templates & Evidence Room**
   * คลังเอกสารตั้งต้นที่ถูกออกแบบมาเพื่อ 2 มาตรฐานนี้โดยเฉพาะ:
     * *NIST Style:* AI System Impact Assessment, Bias & Fairness Testing Log
     * *ISO Style:* AI Policy, Statement of Applicability (SoA)
   * พื้นที่อัปโหลดหลักฐาน (Evidence Room) ผูกกับ Task โดยตรง

4. **Readiness & Audit Dashboard**
   * หน้าปัดแยกความคืบหน้าของแต่ละ Framework (เช่น พร้อมสำหรับ ISO 42001 70% / NIST AI RMF 85%)
   * ระบบ Export รายงานความพร้อมเบื้องต้นเพื่อส่งให้ลูกค้า (Trust Report)

## 5. Out of Scope (สำหรับ เฟสถัดไป)
* การเชื่อมต่อ API แบบ Real-time Monitoring ไปยัง AWS/GitHub
* ระบบ Automated LLM Evaluation (การให้ระบบทดสอบ Bias ของโมเดลแบบอัตโนมัติ)
* การออกใบ Certificate ภายในระบบ (MVP เป็นเพียงเครื่องมือเตรียมความพร้อมให้ Auditor ตรวจ)

## 6. Tech Stack
* **Frontend:** React (Vite), Tailwind CSS, shadcn/ui, React Query, React Hook Form
* **Backend:** Golang (Gin/Fiber), sqlc/GORM
* **Database:** PostgreSQL (โครงสร้าง Relational เหมาะกับการทำ Cross-mapping ระหว่าง Framework และ Task)
* **Storage:** AWS S3 หรือ Cloudflare R2 (ผ่าน Presigned URL)

## 7. Success Metrics (KPIs)
* **Development:** ขึ้นโครงระบบและ Deploy ได้ภายใน 4-6 สัปดาห์
* **User Value:** ผู้ใช้สามารถทำความเข้าใจสิ่งที่ต้องทำของทั้ง ISO และ NIST ได้ภายใน 15 นาทีแรกของการใช้งาน
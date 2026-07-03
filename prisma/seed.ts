import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { UserRole, Department, TicketPriority, TicketStatus } from "../generated/prisma/enums";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
  log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
});

async function main() {
  console.log("Starting seed...\n");


  await prisma.ticket.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 12);




  const admin = await prisma.user.create({
    data: {
      name: "John Admin",
      email: "admin@company.com",
      passwordHash,
      role: UserRole.ADMIN,
      department: Department.IT,
    },
  });
  console.log(`Admin: ${admin.email}`);


  await prisma.user.createMany({
    data: [
      { name: "Sarah Support", email: "sarah@company.com", passwordHash, role: UserRole.IT_STAFF, department: Department.IT },
      { name: "Mike Technician", email: "mike@company.com", passwordHash, role: UserRole.IT_STAFF, department: Department.IT },
      { name: "Emily Engineer", email: "emily@company.com", passwordHash, role: UserRole.IT_STAFF, department: Department.IT },
    ],
  });


  const staffUsers = await prisma.user.findMany({
    where: { role: UserRole.IT_STAFF },
    orderBy: { createdAt: "asc" },
  });
  console.log(`Created ${staffUsers.length} IT Staff`);


  await prisma.user.createMany({
    data: [
      { name: "Alice HR", email: "alice@company.com", passwordHash, role: UserRole.EMPLOYEE, department: Department.HR },
      { name: "Bob Finance", email: "bob@company.com", passwordHash, role: UserRole.EMPLOYEE, department: Department.Finance },
      { name: "Carol Marketing", email: "carol@company.com", passwordHash, role: UserRole.EMPLOYEE, department: Department.Marketing },
      { name: "Dave Operations", email: "dave@company.com", passwordHash, role: UserRole.EMPLOYEE, department: Department.Operations },
      { name: "Eva Sales", email: "eva@company.com", passwordHash, role: UserRole.EMPLOYEE, department: Department.Operations },
    ],
  });

  const employeeUsers = await prisma.user.findMany({
    where: { role: UserRole.EMPLOYEE },
    orderBy: { createdAt: "asc" },
  });
  console.log(`Created ${employeeUsers.length} Employees`);

  // ===== HELPER FUNCTION UNTUK GENERATE RANDOM DATE =====
  const generateRandomDate = (startDate: Date, endDate: Date): Date => {
    const start = startDate.getTime();
    const end = endDate.getTime();
    const randomTime = start + Math.random() * (end - start);
    return new Date(randomTime);
  };

  // ===== FORMAT DATE KE ISO STRING =====
  const formatDate = (date: Date): string => {
    return date.toISOString();
  };



  const ticketData = [

    // ===== OPEN TICKETS (Belum Assign) =====
    {
      title: "Laptop tidak bisa dinyalakan",
      category: "Hardware",
      priority: TicketPriority.HIGH,
      status: TicketStatus.OPEN,
      notes: "Laptop Dell Inspiron mati total, charger sudah diganti tapi tetap tidak ada respons",
      createdById: employeeUsers[0].id,
      assignedToId: null,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Printer di lantai 3 tidak bisa scan",
      category: "Hardware",
      priority: TicketPriority.MEDIUM,
      status: TicketStatus.OPEN,
      notes: "Printer HP LaserJet bisa print tapi fitur scanner error",
      createdById: employeeUsers[1].id,
      assignedToId: null,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Mouse wireless sering disconnect",
      category: "Hardware",
      priority: TicketPriority.LOW,
      status: TicketStatus.OPEN,
      notes: "Mouse Logitech M330 sering putus sambung, baterai baru tapi masih terjadi",
      createdById: employeeUsers[4].id,
      assignedToId: null,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Kabel LAN di ruang rapat putus",
      category: "Network",
      priority: TicketPriority.MEDIUM,
      status: TicketStatus.OPEN,
      notes: "Kabel jaringan di meja rapat utama tidak terkoneksi, perlu penggantian",
      createdById: employeeUsers[3].id,
      assignedToId: null,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Aplikasi zoom tidak bisa share screen",
      category: "Software",
      priority: TicketPriority.HIGH,
      status: TicketStatus.OPEN,
      notes: "Tombol share screen di Zoom berwarna abu-abu, sudah restart tetap sama",
      createdById: employeeUsers[2].id,
      assignedToId: null,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Headset tidak terdengar suara",
      category: "Hardware",
      priority: TicketPriority.LOW,
      status: TicketStatus.OPEN,
      notes: "Headset Plantronics tidak ada suara saat dipakai meeting, coba di device lain juga sama",
      createdById: employeeUsers[4].id,
      assignedToId: null,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Webcam laptop tidak terdeteksi",
      category: "Hardware",
      priority: TicketPriority.MEDIUM,
      status: TicketStatus.OPEN,
      notes: "Webcam internal laptop tidak muncul di device manager, driver sudah diupdate",
      createdById: employeeUsers[2].id,
      assignedToId: null,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Aplikasi slack tidak bisa upload file",
      category: "Software",
      priority: TicketPriority.MEDIUM,
      status: TicketStatus.OPEN,
      notes: "Error upload file di Slack, ukuran file sudah dibawah batas maksimal",
      createdById: employeeUsers[1].id,
      assignedToId: null,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },

    // ===== OPEN TICKETS =====
    {
      title: "Laptop tidak bisa dinyalakan",
      category: "Hardware",
      priority: TicketPriority.HIGH,
      status: TicketStatus.OPEN,
      notes: "Laptop Dell Inspiron mati total, charger sudah diganti tapi tetap tidak ada respons",
      createdById: employeeUsers[0].id,
      assignedToId: null,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Printer di lantai 3 tidak bisa scan",
      category: "Hardware",
      priority: TicketPriority.MEDIUM,
      status: TicketStatus.OPEN,
      notes: "Printer HP LaserJet bisa print tapi fitur scanner error",
      createdById: employeeUsers[1].id,
      assignedToId: null,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Mouse wireless sering disconnect",
      category: "Hardware",
      priority: TicketPriority.LOW,
      status: TicketStatus.OPEN,
      notes: "Mouse Logitech M330 sering putus sambung, baterai baru tapi masih terjadi",
      createdById: employeeUsers[4].id,
      assignedToId: null,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Kabel LAN di ruang rapat putus",
      category: "Network",
      priority: TicketPriority.MEDIUM,
      status: TicketStatus.OPEN,
      notes: "Kabel jaringan di meja rapat utama tidak terkoneksi, perlu penggantian",
      createdById: employeeUsers[3].id,
      assignedToId: null,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Aplikasi zoom tidak bisa share screen",
      category: "Software",
      priority: TicketPriority.HIGH,
      status: TicketStatus.OPEN,
      notes: "Tombol share screen di Zoom berwarna abu-abu, sudah restart tetap sama",
      createdById: employeeUsers[2].id,
      assignedToId: null,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Headset tidak terdengar suara",
      category: "Hardware",
      priority: TicketPriority.LOW,
      status: TicketStatus.OPEN,
      notes: "Headset Plantronics tidak ada suara saat dipakai meeting, coba di device lain juga sama",
      createdById: employeeUsers[3].id,
      assignedToId: null,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Email tidak bisa menerima email baru",
      category: "Software",
      priority: TicketPriority.HIGH,
      status: TicketStatus.IN_PROGRESS,
      notes: "Outlook menampilkan error connection timeout saat sync",
      createdById: employeeUsers[2].id,
      assignedToId: staffUsers[0].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Aplikasi SAP sering crash",
      category: "Software",
      priority: TicketPriority.HIGH,
      status: TicketStatus.IN_PROGRESS,
      notes: "SAP error blue screen setiap kali input invoice besar",
      createdById: employeeUsers[1].id,
      assignedToId: staffUsers[1].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "WiFi kantor lantai 2 sangat lambat",
      category: "Network",
      priority: TicketPriority.MEDIUM,
      status: TicketStatus.IN_PROGRESS,
      notes: "Koneksi internet di area meeting room 2B sering disconnect",
      createdById: employeeUsers[3].id,
      assignedToId: staffUsers[2].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Harddisk eksternal tidak terdeteksi",
      category: "Hardware",
      priority: TicketPriority.MEDIUM,
      status: TicketStatus.IN_PROGRESS,
      notes: "Harddisk WD 2TB tidak muncul di file explorer, sudah coba ganti kabel USB",
      createdById: employeeUsers[2].id,
      assignedToId: staffUsers[0].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Error saat login ke CRM",
      category: "Software",
      priority: TicketPriority.HIGH,
      status: TicketStatus.IN_PROGRESS,
      notes: "CRM menampilkan error 403 forbidden setelah update password",
      createdById: employeeUsers[4].id,
      assignedToId: staffUsers[1].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Koneksi VPN terputus setiap 15 menit",
      category: "Network",
      priority: TicketPriority.HIGH,
      status: TicketStatus.IN_PROGRESS,
      notes: "VPN Cisco sering disconnect, harus reconnect manual terus menerus",
      createdById: employeeUsers[3].id,
      assignedToId: staffUsers[2].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Aplikasi inventory lemot saat input data",
      category: "Software",
      priority: TicketPriority.MEDIUM,
      status: TicketStatus.IN_PROGRESS,
      notes: "Loading lama saat menambahkan item baru di aplikasi inventory",
      createdById: employeeUsers[0].id,
      assignedToId: staffUsers[0].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },

    // ===== RESOLVED TICKETS =====
    {
      title: "Monitor berkedip-kedip",
      category: "Hardware",
      priority: TicketPriority.LOW,
      status: TicketStatus.RESOLVED,
      notes: "Monitor Acer diganti kabel HDMI, sudah normal",
      createdById: employeeUsers[4].id,
      assignedToId: staffUsers[0].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "VPN tidak bisa connect dari rumah",
      category: "Network",
      priority: TicketPriority.MEDIUM,
      status: TicketStatus.RESOLVED,
      notes: "Password VPN expired, sudah direset",
      createdById: employeeUsers[0].id,
      assignedToId: staffUsers[1].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Printer tidak mau print warna",
      category: "Hardware",
      priority: TicketPriority.MEDIUM,
      status: TicketStatus.RESOLVED,
      notes: "Cartridge warna habis, sudah diganti dengan yang baru",
      createdById: employeeUsers[4].id,
      assignedToId: staffUsers[2].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Aplikasi Excel sering force close",
      category: "Software",
      priority: TicketPriority.HIGH,
      status: TicketStatus.RESOLVED,
      notes: "File Excel corrupt, sudah direpair dan diupdate ke versi terbaru",
      createdById: employeeUsers[2].id,
      assignedToId: staffUsers[0].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Switch jaringan mati di lantai 1",
      category: "Network",
      priority: TicketPriority.HIGH,
      status: TicketStatus.RESOLVED,
      notes: "Switch Cisco mati karena listrik, sudah direstart dan normal kembali",
      createdById: employeeUsers[1].id,
      assignedToId: staffUsers[1].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Microphone tidak berfungsi di laptop",
      category: "Hardware",
      priority: TicketPriority.LOW,
      status: TicketStatus.RESOLVED,
      notes: "Driver audio sudah diupdate dan microphone berfungsi normal",
      createdById: employeeUsers[2].id,
      assignedToId: staffUsers[2].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Akses folder server ditolak",
      category: "Network",
      priority: TicketPriority.MEDIUM,
      status: TicketStatus.RESOLVED,
      notes: "Permission folder sudah diatur ulang, akses kembali normal",
      createdById: employeeUsers[2].id,
      assignedToId: staffUsers[0].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },

    // ===== CLOSED TICKETS =====
    {
      title: "Instalasi software desain baru",
      category: "Software",
      priority: TicketPriority.LOW,
      status: TicketStatus.CLOSED,
      notes: "Adobe Creative Suite berhasil diinstall dan diaktivasi",
      createdById: employeeUsers[2].id,
      assignedToId: staffUsers[2].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Keyboard baru untuk staff baru",
      category: "Hardware",
      priority: TicketPriority.LOW,
      status: TicketStatus.CLOSED,
      notes: "Keyboard wireless Corsair sudah diterima dan berfungsi normal",
      createdById: employeeUsers[0].id,
      assignedToId: staffUsers[0].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Setup email company baru",
      category: "Software",
      priority: TicketPriority.MEDIUM,
      status: TicketStatus.CLOSED,
      notes: "Akun email marketing@company.com sudah dibuat dan forwarding aktif",
      createdById: employeeUsers[2].id,
      assignedToId: staffUsers[1].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Penggantian battery UPS",
      category: "Hardware",
      priority: TicketPriority.HIGH,
      status: TicketStatus.CLOSED,
      notes: "Battery UPS sudah diganti dengan yang baru, backup power normal",
      createdById: employeeUsers[2].id,
      assignedToId: staffUsers[2].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Install antivirus di semua PC",
      category: "Software",
      priority: TicketPriority.HIGH,
      status: TicketStatus.CLOSED,
      notes: "Antivirus sudah diinstall di 50 PC dan diupdate signature terbaru",
      createdById: employeeUsers[1].id,
      assignedToId: staffUsers[0].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Setting printer jaringan untuk divisi HRD",
      category: "Hardware",
      priority: TicketPriority.MEDIUM,
      status: TicketStatus.CLOSED,
      notes: "Printer network sudah di share dan semua user HRD bisa print",
      createdById: employeeUsers[3].id,
      assignedToId: staffUsers[1].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Migrasi data ke cloud selesai",
      category: "Network",
      priority: TicketPriority.HIGH,
      status: TicketStatus.CLOSED,
      notes: "Semua data sudah berhasil di migrasi ke Google Cloud dengan zero downtime",
      createdById: employeeUsers[0].id,
      assignedToId: staffUsers[2].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Update firmware switch jaringan",
      category: "Network",
      priority: TicketPriority.MEDIUM,
      status: TicketStatus.CLOSED,
      notes: "Firmware switch sudah diupdate ke versi terbaru, performance meningkat",
      createdById: employeeUsers[4].id,
      assignedToId: staffUsers[0].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Training software baru untuk tim",
      category: "Software",
      priority: TicketPriority.LOW,
      status: TicketStatus.CLOSED,
      notes: "Training Figma untuk tim desain sudah selesai, semua peserta puas",
      createdById: employeeUsers[0].id,
      assignedToId: staffUsers[1].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Setup VLAN untuk network security",
      category: "Network",
      priority: TicketPriority.HIGH,
      status: TicketStatus.CLOSED,
      notes: "VLAN sudah dikonfigurasi sesuai dengan kebutuhan security company",
      createdById: employeeUsers[2].id,
      assignedToId: staffUsers[2].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Perbaikan port USB di laptop",
      category: "Hardware",
      priority: TicketPriority.MEDIUM,
      status: TicketStatus.CLOSED,
      notes: "Port USB sudah diperbaiki dan berfungsi normal untuk semua device",
      createdById: employeeUsers[1].id,
      assignedToId: staffUsers[0].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Monitoring tool dashboard untuk IT",
      category: "Software",
      priority: TicketPriority.MEDIUM,
      status: TicketStatus.CLOSED,
      notes: "Dashboard monitoring menggunakan Grafana sudah selesai dibuat",
      createdById: employeeUsers[3].id,
      assignedToId: staffUsers[1].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
    {
      title: "Penggantian kabel fiber optik",
      category: "Network",
      priority: TicketPriority.HIGH,
      status: TicketStatus.CLOSED,
      notes: "Kabel fiber optik di lantai 2 sudah diganti, koneksi internet stabil",
      createdById: employeeUsers[2].id,
      assignedToId: staffUsers[2].id,
      createdAt: formatDate(generateRandomDate(new Date('2026-01-01'), new Date('2026-01-15'))),
    },
  ];

  console.log(`Total tickets: ${ticketData.length}`);
  console.log(`Open tickets: ${ticketData.filter(t => t.status === TicketStatus.OPEN).length}`);
  console.log(`In Progress: ${ticketData.filter(t => t.status === TicketStatus.IN_PROGRESS).length}`);
  console.log(`Resolved: ${ticketData.filter(t => t.status === TicketStatus.RESOLVED).length}`);
  console.log(`Closed: ${ticketData.filter(t => t.status === TicketStatus.CLOSED).length}`);

  for (const ticket of ticketData) {
    await prisma.ticket.create({ data: ticket });
    const assignee = ticket.assignedToId
      ? staffUsers.find((s) => s.id === ticket.assignedToId)?.name
      : "Unassigned";
    console.log(`Ticket: "${ticket.title}" | Status: ${ticket.status} | Assigned: ${assignee}`);
  }


  const ticketStats = await prisma.ticket.groupBy({
    by: ["status"],
    _count: true,
  });

  console.log("\n Ticket Summary:");
  ticketStats.forEach((stat) => {
    console.log(`   ${stat.status}: ${stat._count}`);
  });

  console.log("\nSeed completed successfully!");
  console.log("\nLogin Credentials:");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

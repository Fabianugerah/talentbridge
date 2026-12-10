import { prisma } from "../lib/prisma";

async function main() {
  const competencyData = [
    {
      name: "Analytical Thinking",
      description:
        "Kemampuan menganalisis informasi dan menemukan penyebab masalah.",
    },
    {
      name: "Problem Solving",
      description:
        "Kemampuan menemukan solusi yang efektif terhadap suatu masalah.",
    },
    {
      name: "Information Management",
      description:
        "Kemampuan mengelola, memeriksa, dan menggunakan informasi secara tepat.",
    },
    {
      name: "Communication",
      description:
        "Kemampuan menyampaikan informasi dan berkoordinasi dengan orang lain.",
    },
    {
      name: "Decision Making",
      description:
        "Kemampuan menentukan keputusan berdasarkan informasi dan pertimbangan yang tersedia.",
    },
  ];

  const competencies: Record<string, string> = {};

  for (const item of competencyData) {
    const competency = await prisma.competency.upsert({
      where: { name: item.name },
      update: { description: item.description },
      create: item,
    });

    competencies[item.name] = competency.id;
  }

  // 2. Data studi kasus dan pertanyaan
  const assessmentData = [
    {
      title: "Business Operations",
      field: "Business",
      description:
        "Kamu menjadi bagian dari tim operasional yang mengalami keterlambatan dalam mencapai target pengiriman mingguan.",
      questions: [
        {
          prompt:
            "Tim mengalami keterlambatan pengiriman selama beberapa hari. Apa langkah pertama yang paling tepat?",
          competency: "Analytical Thinking",
          options: [
            { label: "Langsung meminta tim bekerja lebih cepat.", score: 1 },
            {
              label:
                "Memeriksa data pesanan dan proses pengiriman untuk menemukan penyebab keterlambatan.",
              score: 4,
            },
            {
              label:
                "Mengurangi jumlah pesanan yang diterima tanpa analisis lebih lanjut.",
              score: 2,
            },
            {
              label:
                "Menunggu laporan dari tim lain sebelum melakukan pemeriksaan.",
              score: 3,
            },
          ],
        },
        {
          prompt:
            "Setelah menemukan bahwa keterlambatan terjadi pada proses pengemasan, apa tindakan yang sebaiknya dilakukan?",
          competency: "Problem Solving",
          options: [
            { label: "Membiarkan proses berjalan seperti biasa.", score: 1 },
            { label: "Menyalahkan petugas yang bertanggung jawab.", score: 2 },
            {
              label:
                "Mengevaluasi alur pengemasan dan mengusulkan perbaikan proses.",
              score: 4,
            },
            { label: "Memindahkan seluruh pekerjaan ke tim lain.", score: 3 },
          ],
        },
      ],
    },
    {
      title: "Information Management",
      field: "Technology",
      description:
        "Sebuah tim menemukan perbedaan jumlah stok barang antara laporan sistem dan kondisi di gudang.",
      questions: [
        {
          prompt:
            "Apa yang perlu dilakukan sebelum memperbarui data stok pada sistem?",
          competency: "Information Management",
          options: [
            { label: "Mengubah angka berdasarkan perkiraan.", score: 1 },
            {
              label:
                "Menggunakan angka dari laporan yang paling baru tanpa pemeriksaan.",
              score: 2,
            },
            {
              label:
                "Memeriksa catatan transaksi dan mencocokkannya dengan kondisi stok sebenarnya.",
              score: 4,
            },
            {
              label: "Menghapus data lama agar tidak terjadi perbedaan.",
              score: 1,
            },
          ],
        },
        {
          prompt:
            "Setelah ditemukan bahwa beberapa transaksi belum tercatat, apa langkah berikutnya?",
          competency: "Analytical Thinking",
          options: [
            {
              label:
                "Memasukkan data transaksi yang terlewat setelah memverifikasi bukti transaksi.",
              score: 4,
            },
            { label: "Mengabaikan selisih karena jumlahnya kecil.", score: 1 },
            {
              label: "Mengubah seluruh data stok agar terlihat sesuai.",
              score: 2,
            },
            {
              label:
                "Meminta orang lain memperbaiki tanpa memberikan informasi pendukung.",
              score: 3,
            },
          ],
        },
      ],
    },
    {
      title: "Communication and Decision Making",
      field: "Teamwork",
      description:
        "Sebuah tim proyek menghadapi risiko keterlambatan karena salah satu bagian pekerjaan belum selesai.",
      questions: [
        {
          prompt:
            "Apa tindakan yang paling tepat ketika kamu mengetahui bahwa target penyelesaian proyek berisiko terlambat?",
          competency: "Communication",
          options: [
            {
              label: "Menunggu sampai batas waktu proyek terlewati.",
              score: 1,
            },
            {
              label:
                "Menyampaikan kondisi kepada anggota tim dan penanggung jawab disertai informasi yang jelas.",
              score: 4,
            },
            {
              label: "Menyampaikan masalah hanya kepada teman terdekat.",
              score: 2,
            },
            {
              label: "Mengerjakan seluruh tugas sendiri tanpa berkoordinasi.",
              score: 3,
            },
          ],
        },
        {
          prompt:
            "Tim memiliki dua alternatif solusi untuk mengejar target. Bagaimana kamu menentukan pilihan?",
          competency: "Decision Making",
          options: [
            {
              label:
                "Memilih solusi yang paling mudah tanpa mempertimbangkan dampaknya.",
              score: 1,
            },
            {
              label: "Mengikuti pilihan anggota tim yang paling senior.",
              score: 2,
            },
            {
              label:
                "Membandingkan manfaat, risiko, waktu, dan sumber daya dari setiap alternatif.",
              score: 4,
            },
            {
              label: "Memilih solusi secara acak agar keputusan cepat dibuat.",
              score: 1,
            },
          ],
        },
      ],
    },
  ];

  // 3. Simpan studi kasus, pertanyaan, dan pilihan jawaban
  for (const item of assessmentData) {
    const existingCase = await prisma.assessmentCase.findFirst({
      where: { title: item.title },
    });

    const assessmentCase = existingCase
      ? await prisma.assessmentCase.update({
          where: { id: existingCase.id },
          data: {
            field: item.field,
            description: item.description,
            isActive: true,
          },
        })
      : await prisma.assessmentCase.create({
          data: {
            title: item.title,
            field: item.field,
            description: item.description,
          },
        });

    for (let i = 0; i < item.questions.length; i++) {
      const questionData = item.questions[i];

      const question = await prisma.assessmentQuestion.upsert({
        where: {
          assessmentCaseId_order: {
            assessmentCaseId: assessmentCase.id,
            order: i + 1,
          },
        },
        update: {
          prompt: questionData.prompt,
          competencyId: competencies[questionData.competency],
        },
        create: {
          assessmentCaseId: assessmentCase.id,
          competencyId: competencies[questionData.competency],
          prompt: questionData.prompt,
          order: i + 1,
        },
      });

      // Hapus pilihan lama agar seed aman dijalankan ulang.
      await prisma.assessmentOption.deleteMany({
        where: { questionId: question.id },
      });

      await prisma.assessmentOption.createMany({
        data: questionData.options.map((option, index) => ({
          questionId: question.id,
          label: option.label,
          score: option.score,
          order: index + 1,
        })),
      });
    }
  }

  console.log("Assessment seed berhasil disimpan!");
}

main()
  .catch((error) => {
    console.error("Gagal menjalankan assessment seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

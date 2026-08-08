import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { ResumeData } from "@/types/resume";

/**
 * Generates a clean, ATS-compliant, vector PDF directly from ResumeData using pdf-lib
 */
export async function generateResumePdf(resumeData: ResumeData): Promise<Blob> {
  const pdfDoc = await PDFDocument.create();
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  let page = pdfDoc.addPage([612, 792]); // Standard Letter size
  const { width, height } = page.getSize();
  const margin = 45;
  let y = height - margin;

  const primaryColor = rgb(0.1, 0.1, 0.15);
  const secondaryColor = rgb(0.3, 0.3, 0.35);

  function checkPageSpace(requiredSpace: number) {
    if (y - requiredSpace < margin) {
      page = pdfDoc.addPage([612, 792]);
      y = height - margin;
    }
  }

  // 1. Header & Contact Details
  page.drawText(resumeData.contact.name.toUpperCase(), {
    x: margin,
    y: y - 10,
    size: 18,
    font: fontBold,
    color: primaryColor,
  });
  y -= 30;

  const contactLine = [
    resumeData.contact.phone,
    resumeData.contact.email,
    resumeData.contact.location,
    resumeData.contact.linkedin,
    resumeData.contact.github,
  ]
    .filter(Boolean)
    .join("  |  ");

  page.drawText(contactLine, {
    x: margin,
    y: y,
    size: 8.5,
    font: fontRegular,
    color: secondaryColor,
  });
  y -= 25;

  // Divider Line
  page.drawLine({
    start: { x: margin, y },
    end: { x: width - margin, y },
    thickness: 1,
    color: rgb(0.8, 0.8, 0.85),
  });
  y -= 20;

  // Section Header Helper
  function drawSectionHeader(title: string) {
    checkPageSpace(35);
    page.drawText(title.toUpperCase(), {
      x: margin,
      y: y,
      size: 11,
      font: fontBold,
      color: rgb(0.15, 0.2, 0.35),
    });
    y -= 4;
    page.drawLine({
      start: { x: margin, y },
      end: { x: width - margin, y },
      thickness: 0.75,
      color: rgb(0.7, 0.7, 0.75),
    });
    y -= 15;
  }

  // Helper for word wrapped text
  function drawWrappedText(text: string, fontSize = 9.5, isBullet = false) {
    const maxWidth = width - margin * 2 - (isBullet ? 15 : 0);
    const startX = margin + (isBullet ? 15 : 0);
    const words = text.split(" ");
    let currentLine = "";

    if (isBullet) {
      checkPageSpace(14);
      page.drawText("•", {
        x: margin + 4,
        y: y,
        size: fontSize,
        font: fontBold,
        color: primaryColor,
      });
    }

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const testWidth = fontRegular.widthOfTextAtSize(testLine, fontSize);

      if (testWidth > maxWidth) {
        checkPageSpace(14);
        page.drawText(currentLine, {
          x: startX,
          y,
          size: fontSize,
          font: fontRegular,
          color: primaryColor,
        });
        y -= 13;
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }

    if (currentLine) {
      checkPageSpace(14);
      page.drawText(currentLine, {
        x: startX,
        y,
        size: fontSize,
        font: fontRegular,
        color: primaryColor,
      });
      y -= 15;
    }
  }

  // 2. Summary
  if (resumeData.summary) {
    drawSectionHeader("Professional Summary");
    drawWrappedText(resumeData.summary, 9.5);
    y -= 10;
  }

  // 3. Technical Skills
  if (resumeData.skills && resumeData.skills.length > 0) {
    drawSectionHeader("Technical Skills");
    for (const skill of resumeData.skills) {
      const lineText = `${skill.category}: ${skill.items}`;
      drawWrappedText(lineText, 9.5);
    }
    y -= 10;
  }

  // 4. Experience
  if (resumeData.experience && resumeData.experience.length > 0) {
    drawSectionHeader("Professional Experience");
    for (const exp of resumeData.experience) {
      checkPageSpace(30);

      // Title and Date Line
      page.drawText(exp.title, {
        x: margin,
        y,
        size: 10.5,
        font: fontBold,
        color: primaryColor,
      });

      if (exp.dates) {
        const dateWidth = fontRegular.widthOfTextAtSize(exp.dates, 9);
        page.drawText(exp.dates, {
          x: width - margin - dateWidth,
          y,
          size: 9,
          font: fontRegular,
          color: secondaryColor,
        });
      }
      y -= 14;

      if (exp.company) {
        page.drawText(exp.company + (exp.location ? ` — ${exp.location}` : ""), {
          x: margin,
          y,
          size: 9.5,
          font: fontBold,
          color: secondaryColor,
        });
        y -= 14;
      }

      for (const bullet of exp.bullets) {
        drawWrappedText(bullet, 9, true);
      }
      y -= 6;
    }
    y -= 5;
  }

  // 5. Projects
  if (resumeData.projects && resumeData.projects.length > 0) {
    drawSectionHeader("Key Projects");
    for (const proj of resumeData.projects) {
      checkPageSpace(25);
      page.drawText(proj.name + (proj.techStack ? ` (${proj.techStack})` : ""), {
        x: margin,
        y,
        size: 10,
        font: fontBold,
        color: primaryColor,
      });
      y -= 14;

      for (const bullet of proj.bullets) {
        drawWrappedText(bullet, 9, true);
      }
      y -= 6;
    }
    y -= 5;
  }

  // 6. Education
  if (resumeData.education && resumeData.education.length > 0) {
    drawSectionHeader("Education");
    for (const edu of resumeData.education) {
      checkPageSpace(25);
      page.drawText(edu.degree, {
        x: margin,
        y,
        size: 10,
        font: fontBold,
        color: primaryColor,
      });
      if (edu.dates) {
        const dateWidth = fontRegular.widthOfTextAtSize(edu.dates, 9);
        page.drawText(edu.dates, {
          x: width - margin - dateWidth,
          y,
          size: 9,
          font: fontRegular,
          color: secondaryColor,
        });
      }
      y -= 13;
      page.drawText(edu.institution, {
        x: margin,
        y,
        size: 9,
        font: fontRegular,
        color: secondaryColor,
      });
      y -= 16;
    }
  }

  const pdfBytes = await pdfDoc.save();
  return new Blob([pdfBytes as any], { type: "application/pdf" });
}

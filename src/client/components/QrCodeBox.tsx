import { useEffect, useState } from "react";
import QRCode from "qrcode";

interface QrCodeBoxProps {
  value: string;
  size?: number;
}

export function QrCodeBox({ value, size = 210 }: QrCodeBoxProps) {
  const [svg, setSvg] = useState<string>("");

  useEffect(() => {
    let active = true;
    QRCode.toString(value, {
      type: "svg",
      margin: 2,
      color: {
        dark: "#0f172a",
        light: "#ffffff",
      },
    })
      .then((markup) => {
        if (active) setSvg(markup);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [value]);

  return (
    <div
      className="qr-box"
      style={{ width: size, height: size }}
      aria-label={`QR Code für ${value}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

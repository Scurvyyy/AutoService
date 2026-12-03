
import {
  ClipboardList,
  CalendarDays,
  CheckCircle2,
  Wrench,
  ArrowRight
} from "lucide-react";

import "../styles/howitwork.css";

const steps = [
  {
    number: "01",
    icon: ClipboardList,
    title: "Үйлчилгээ сонгох",
    description:
      "Автомашиндаа шаардлагатай засвар үйлчилгээг жагсаалтаас сонгоно."
  },
  {
    number: "02",
    icon: CalendarDays,
    title: "Өдөр сонгох",
    description:
      "Өөрт тохиромжтой өдрийг сонгож, захиалгын мэдээллээ илгээнэ."
  },
  {
    number: "03",
    icon: CheckCircle2,
    title: "Захиалга баталгаажих",
    description:
      "Захиалга Pending төлөвтэй бүртгэгдэж, админ засварчин хуваарилна."
  },
  {
    number: "04",
    icon: Wrench,
    title: "Засвар үйлчилгээ авах",
    description:
      "Товлосон өдөр ирж үйлчлүүлэн, засварын явцаа системээс хянах боломжтой."
  }
];

function HowItWorks() {
  return (
    <section className="how-section" id="how-it-works">
      <div className="how-container">

        <div className="how-heading">
          <span className="how-eyebrow">
            ЗАХИАЛГЫН ҮЕ ШАТ
          </span>

          <h2 className="how-title">
            Хэрхэн <span>захиалах вэ?</span>
          </h2>

          <p className="how-subtitle">
            Ердөө дөрвөн алхмаар засвар үйлчилгээний
            захиалгаа үүсгэж, явцыг нь хянаарай.
          </p>
        </div>

        <div className="how-grid">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div className="how-step" key={step.number}>
                <article className="how-card">
                  <div className="how-card-top">
                    <div className="how-icon">
                      <Icon size={27} strokeWidth={1.8} />
                    </div>

                    <span className="how-number">
                      {step.number}
                    </span>
                  </div>

                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>

                {index < steps.length - 1 && (
                  <div className="how-connector" aria-hidden="true">
                    <ArrowRight size={20} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

export default HowItWorks;

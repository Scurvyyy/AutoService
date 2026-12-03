
import {
  Zap,
  ShieldCheck,
  BadgeDollarSign,
  CalendarCheck,
  ArrowUpRight
} from "lucide-react";

import "../styles/whychooseus.css";

const benefits = [
  {
    number: "01",
    icon: Zap,
    title: "Шуурхай үйлчилгээ",
    description:
      "Цаг хугацааг тань хэмнэж, засвар үйлчилгээг зохион байгуулалттай гүйцэтгэнэ."
  },
  {
    number: "02",
    icon: ShieldCheck,
    title: "Мэргэжлийн засварчид",
    description:
      "Туршлагатай засварчдын баг таны автомашинд тохирсон үйлчилгээ үзүүлнэ."
  },
  {
    number: "03",
    icon: BadgeDollarSign,
    title: "Ил тод үнийн мэдээлэл",
    description:
      "Үйлчилгээний үнийг урьдчилан харж, өөрт тохирох үйлчилгээг сонгоорой."
  },
  {
    number: "04",
    icon: CalendarCheck,
    title: "Онлайн цаг захиалга",
    description:
      "Хүссэн үйлчилгээгээ сонгож, тохиромжтой өдрөө онлайнаар захиалаарай."
  }
];

function WhyChooseUsSection() {
  return (
    <section className="why-section" id="why-us">
      <div className="why-container">
        <div className="why-heading">
          <span className="why-eyebrow">БИДНИЙ ДАВУУ ТАЛ</span>

          <h2>
            Яагаад <span>биднийг сонгох вэ?</span>
          </h2>

          <p>
            Автомашины засвар үйлчилгээг илүү хялбар,
            ойлгомжтой, хүртээмжтэй болгохыг зорьж байна.
          </p>
        </div>

        <div className="why-grid">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <article className="why-card" key={benefit.number}>
                <div className="why-card-top">
                  <div className="why-icon">
                    <Icon size={27} strokeWidth={1.8} />
                  </div>

                  <span className="why-number">
                    {benefit.number}
                  </span>
                </div>

                <div className="why-card-content">
                  <h3>{benefit.title}</h3>
                  <p>{benefit.description}</p>
                </div>

                <ArrowUpRight
                  className="why-arrow"
                  size={21}
                  aria-hidden="true"
                />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default WhyChooseUsSection;

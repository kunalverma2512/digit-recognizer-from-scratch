import { motion } from 'framer-motion'
import NetworkVisualizer from '../components/NetworkVisualizer'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
}

const cardStyle = {
  background: '#FFFFFF',
  border: '1px solid #E8EAED',
  borderRadius: 12,
  padding: 24,
  boxShadow: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
}

const LAYER_CARDS = [
  { emoji: '📥', title: 'Input Layer', desc: 'Receives 784 values — one per pixel of the 28×28 grayscale digit image. Each value is normalized to [0, 1] where 1 is black and 0 is white.' },
  { emoji: '🔀', title: 'Hidden Layers', desc: 'Two dense layers of 128 and 64 neurons apply learned weights and ReLU activation. These layers extract increasingly abstract features from the digit.' },
  { emoji: '📤', title: 'Output Layer', desc: 'Ten neurons produce a probability distribution over digits 0–9 via Softmax. The neuron with the highest value is the network\'s prediction.' },
]

const MATH_STEPS = [
  {
    step: 1, title: 'Forward Pass',
    desc: 'Each input pixel is multiplied by a weight and summed across all neurons in the next layer, then a bias is added. An activation function (ReLU or Softmax) is then applied to introduce non-linearity and squash the outputs.',
  },
  {
    step: 2, title: 'Calculate Loss',
    desc: 'The network\'s output probabilities are compared to the correct label using Cross-Entropy Loss. This produces a single number that tells us how wrong the prediction is — higher is worse.',
  },
  {
    step: 3, title: 'Backpropagation',
    desc: 'The loss is differentiated with respect to every weight using the chain rule. These gradients tell each weight which direction to move. Gradient Descent then takes a small step in the downhill direction, slowly reducing the loss.',
  },
]

const TECH_PILLS = ['NumPy', 'FastAPI', 'React', 'Recharts', 'Framer Motion']

export default function ExplainerPage() {
  return (
    <div className="max-w-[800px] mx-auto px-4 py-8 md:px-8 md:pb-20">

      {/* Section 1 — Hero */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="mb-10 md:mb-12"
      >
        <h1 className="text-2xl md:text-[28px] font-medium text-[#202124] m-0 mb-2 md:mb-2.5">
          How This Works
        </h1>
        <p className="text-[15px] md:text-base text-[#5F6368] m-0 leading-[1.6]">
          A neural network built with 300 lines of Python and zero ML frameworks.
        </p>
      </motion.div>

      {/* Section 2 — Architecture */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="mb-10 md:mb-12"
      >
        <h2 className="text-[17px] md:text-[18px] font-medium text-[#202124] mb-4 md:mb-5">
          The Architecture
        </h2>
        <NetworkVisualizer />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
          {LAYER_CARDS.map(card => (
            <div key={card.title} style={cardStyle}>
              <div style={{ fontSize: 22, marginBottom: 10 }}>{card.emoji}</div>
              <div style={{ fontSize: 14, fontWeight: 500, color: '#202124', marginBottom: 8 }}>
                {card.title}
              </div>
              <div style={{ fontSize: 13, color: '#5F6368', lineHeight: 1.6 }}>
                {card.desc}
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Section 3 — The Math */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        style={{ marginBottom: 48 }}
      >
        <h2 style={{ fontSize: 18, fontWeight: 500, color: '#202124', marginBottom: 20 }}>
          The Math, in Plain English
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {MATH_STEPS.map(s => (
            <motion.div
              key={s.step}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              style={{ ...cardStyle, display: 'flex', gap: 16, alignItems: 'flex-start' }}
            >
              <div style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: '#1A73E8',
                color: '#FFFFFF',
                fontSize: 13,
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                marginTop: 2,
              }}>
                {s.step}
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 500, color: '#202124', marginBottom: 6 }}>
                  {s.title}
                </div>
                <div style={{ fontSize: 14, color: '#5F6368', lineHeight: 1.65 }}>
                  {s.desc}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Section 4 — Tech Stack */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        <h2 style={{ fontSize: 18, fontWeight: 500, color: '#202124', marginBottom: 16 }}>
          Tech Stack
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {TECH_PILLS.map(tech => (
            <span key={tech} style={{
              background: '#FFFFFF',
              border: '1px solid #E8EAED',
              color: '#5F6368',
              fontSize: 13,
              fontWeight: 500,
              padding: '6px 16px',
              borderRadius: 24,
            }}>
              {tech}
            </span>
          ))}
        </div>
      </motion.div>

    </div>
  )
}
